-- Additive intake and private email queue. Existing anonymous column grants
-- and the original submit_yacht_proposal contract remain available.
begin;

alter table public.yacht_enquiries
  alter column yacht_slug drop not null,
  alter column yacht_name drop not null,
  add column enquiry_kind text check (enquiry_kind in ('general','yacht','cabin','sail-and-stay')),
  add column cruising_area text check (cruising_area in ('british-virgin-islands','us-virgin-islands','st-martin','antigua','grenadines','bahamas','other','undecided')),
  add column charter_type text check (charter_type in ('crewed','captain-only','bareboat','cabin','sail-and-stay','undecided')),
  add column marketing_destination text check (marketing_destination in ('british-virgin-islands','us-virgin-islands','st-martin','antigua','grenadines','bahamas','other','undecided')),
  add column adult_count integer check (adult_count between 0 and guest_count),
  add column child_count integer check (child_count between 0 and guest_count),
  add column preferred_yacht text check (char_length(preferred_yacht) between 1 and 100),
  add column preferred_yacht_id text check (char_length(preferred_yacht_id) between 1 and 64),
  add column cabin_request text check (cabin_request is null or (cabin_request in ('enquiry','hold','callback') and enquiry_kind is not distinct from 'cabin')),
  add constraint yacht_enquiries_guest_breakdown_check check (adult_count is null or child_count is null or adult_count + child_count = guest_count),
  add column budget_usd integer check (budget_usd between 1 and 100000000),
  add column originating_page text,
  add column submission_page text,
  add column proposal_payload_hash text,
  add constraint yacht_enquiries_selection_check check (
    case when enquiry_kind = 'general'
      then yacht_slug is null and yacht_name is null and cya_yacht_id is null and cruising_area is not null and charter_type is not null
      else yacht_slug is not null and yacht_name is not null
    end
  );

create table public.charter_enquiry_notifications (
  reference uuid not null references public.yacht_enquiries(client_request_id),
  audience text not null check (audience in ('broker','guest')),
  message jsonb not null,
  provider_message_id text,
  accepted_at timestamptz,
  outcome text not null default 'pending' check (outcome in ('pending','failed','uncertain','accepted','needs_review')),
  first_attempt_at timestamptz,
  last_attempt_at timestamptz,
  attempt_id uuid,
  lease_until timestamptz,
  attempt_count integer not null default 0,
  primary key (reference, audience)
);

alter table public.charter_enquiry_notifications enable row level security;
revoke all on public.charter_enquiry_notifications from public, anon, authenticated;
grant select, insert, update on public.charter_enquiry_notifications to service_role;
create index charter_enquiry_notifications_open_idx
  on public.charter_enquiry_notifications (last_attempt_at, reference)
  where accepted_at is null;

-- Keep legacy writers on their original contract. The old application must not
-- try a legacy notification for a reference owned by the new queue.
alter function public.submit_yacht_proposal(jsonb,text) rename to submit_yacht_proposal_legacy;
create function public.submit_yacht_proposal(p_enquiry jsonb, p_requester_hash text)
returns text
language plpgsql security invoker set search_path = ''
as $$
declare
  reference uuid := (p_enquiry->>'client_request_id')::uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('proposal-id:' || reference::text, 0));
  if exists (select 1 from public.yacht_enquiries where client_request_id = reference and enquiry_kind is not null) then
    return 'conflict';
  end if;
  return public.submit_yacht_proposal_legacy(p_enquiry, p_requester_hash);
end;
$$;
revoke all on function public.submit_yacht_proposal(jsonb,text) from public, anon, authenticated;
grant execute on function public.submit_yacht_proposal(jsonb,text) to service_role;

create function public.submit_charter_enquiry(
  p_enquiry jsonb, p_requester_hash text, p_payload_hash text, p_broker_message jsonb, p_guest_message jsonb
) returns text
language plpgsql security invoker set search_path = ''
as $$
declare
  proposal public.yacht_enquiries := jsonb_populate_record(null::public.yacht_enquiries, p_enquiry);
  existing public.yacht_enquiries;
begin
  if proposal.enquiry_kind is null or p_requester_hash is null or p_payload_hash is null then
    raise exception 'Missing intake metadata';
  end if;
  -- Share these locks with the original writer during a rolling release.
  perform pg_advisory_xact_lock(hashtextextended('proposal-id:' || proposal.client_request_id::text, 0));
  select * into existing from public.yacht_enquiries where client_request_id = proposal.client_request_id;
  if found then
    if existing.proposal_requester_hash is null then return 'conflict'; end if;
    if existing.enquiry_kind is null then
      if lower(existing.email) is distinct from lower(proposal.email) or existing.yacht_slug is distinct from proposal.yacht_slug then
        return 'conflict';
      end if;
      return 'legacy';
    end if;
    if existing.proposal_payload_hash is distinct from p_payload_hash then return 'conflict'; end if;
    return 'replayed';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('proposal-ip:' || p_requester_hash, 0));
  perform pg_advisory_xact_lock(hashtextextended('proposal-email:' || lower(proposal.email), 0));
  if (select count(*) from public.yacht_enquiries
      where proposal_requester_hash = p_requester_hash and created_at > now() - interval '1 hour') >= 12
    or (select count(*) from public.yacht_enquiries
        where proposal_requester_hash is not null and lower(email) = lower(proposal.email)
        and created_at > now() - interval '1 hour') >= 4 then
    return 'rate_limited';
  end if;

  insert into public.yacht_enquiries (
    client_request_id, enquiry_kind, yacht_slug, yacht_name, cya_yacht_id, full_name, email,
    phone, preferred_dates, flexible_dates, guest_count, special_occasion, additional_requests,
    marketing_opt_in, privacy_consent, lead_source, utm_params, landing_page_url, proposal_requester_hash,
    proposal_payload_hash, originating_page, submission_page, cruising_area, charter_type, budget_usd,
    marketing_destination, adult_count, child_count, preferred_yacht, preferred_yacht_id, cabin_request
  ) values (
    proposal.client_request_id, proposal.enquiry_kind, proposal.yacht_slug, proposal.yacht_name, proposal.cya_yacht_id,
    proposal.full_name, proposal.email, proposal.phone, proposal.preferred_dates, proposal.flexible_dates,
    proposal.guest_count, proposal.special_occasion, proposal.additional_requests, proposal.marketing_opt_in,
    proposal.privacy_consent, proposal.lead_source, proposal.utm_params, proposal.landing_page_url, p_requester_hash,
    p_payload_hash, proposal.originating_page, proposal.submission_page, proposal.cruising_area, proposal.charter_type,
    proposal.budget_usd, proposal.marketing_destination, proposal.adult_count, proposal.child_count,
    proposal.preferred_yacht, proposal.preferred_yacht_id, proposal.cabin_request
  );
  insert into public.charter_enquiry_notifications (reference, audience, message) values
    (proposal.client_request_id, 'broker', p_broker_message),
    (proposal.client_request_id, 'guest', p_guest_message);
  return 'saved';
end;
$$;

create function public.claim_charter_notification(p_reference uuid, p_audience text)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  notification public.charter_enquiry_notifications;
  attempted_at timestamptz := clock_timestamp();
  recorded_message_id text;
begin
  select * into notification from public.charter_enquiry_notifications
    where reference = p_reference and audience = p_audience for update;
  if not found then return null; end if;
  if notification.outcome in ('accepted','needs_review') then
    return jsonb_build_object('status', notification.outcome);
  end if;

  -- The original endpoint can record acceptance during an overlapping deployment.
  select case when p_audience = 'broker' then proposal_broker_email_id else proposal_guest_email_id end
    into recorded_message_id from public.yacht_enquiries where client_request_id = p_reference;
  if recorded_message_id is not null then
    update public.charter_enquiry_notifications set
      provider_message_id = recorded_message_id, accepted_at = attempted_at, message = '{}'::jsonb,
      outcome = 'accepted', attempt_id = null, lease_until = null
    where reference = p_reference and audience = p_audience;
    return jsonb_build_object('status', 'accepted');
  end if;

  if notification.first_attempt_at <= attempted_at - interval '23 hours' then
    return jsonb_build_object('status', 'needs_review');
  end if;
  if notification.lease_until > attempted_at then return jsonb_build_object('status', 'pending'); end if;

  update public.charter_enquiry_notifications set
    attempt_id = gen_random_uuid(), lease_until = attempted_at + interval '30 seconds',
    first_attempt_at = coalesce(first_attempt_at, attempted_at), last_attempt_at = attempted_at,
    attempt_count = attempt_count + 1, outcome = 'uncertain'
  where reference = p_reference and audience = p_audience returning * into notification;
  return jsonb_build_object('attempt', notification.attempt_id, 'message', notification.message);
end;
$$;

create function public.finish_charter_notification(
  p_reference uuid, p_audience text, p_attempt uuid, p_message_id text, p_rejected boolean, p_routing_review boolean
) returns text
language plpgsql security invoker set search_path = ''
as $$
declare
  completed text;
begin
  update public.charter_enquiry_notifications set
    provider_message_id = p_message_id,
    message = case when p_message_id is null then message else '{}'::jsonb end,
    accepted_at = case when p_message_id is not null then now() end,
    outcome = case when p_message_id is not null then 'accepted' when p_routing_review then 'needs_review' when p_rejected then 'failed' else 'uncertain' end,
    first_attempt_at = case when p_rejected and first_attempt_at = last_attempt_at then null else first_attempt_at end,
    attempt_id = null,
    lease_until = case when p_message_id is not null or p_routing_review then null
      when p_rejected then now() + interval '5 seconds' else lease_until end
  where reference = p_reference and audience = p_audience and attempt_id = p_attempt
  returning outcome into completed;

  if completed = 'accepted' then
    if p_audience = 'broker' then
      update public.yacht_enquiries set proposal_broker_email_id = p_message_id where client_request_id = p_reference;
    else
      update public.yacht_enquiries set proposal_guest_email_id = p_message_id where client_request_id = p_reference;
    end if;
  end if;

  return completed;
end;
$$;

-- One operational conversion per durable intake. Replays and notification
-- retries cannot create another source row. There is no public analytics feed.
create view public.charter_enquiry_conversion_counts with (security_invoker = true) as
select (created_at at time zone 'UTC')::date as day_utc, enquiry_kind, cruising_area, charter_type, count(*) as conversions
from public.yacht_enquiries where enquiry_kind is not null
group by 1, 2, 3, 4;
revoke all on public.charter_enquiry_conversion_counts from public, anon, authenticated;
grant select on public.charter_enquiry_conversion_counts to service_role;

revoke all on function public.submit_charter_enquiry(jsonb,text,text,jsonb,jsonb) from public, anon, authenticated;
revoke all on function public.claim_charter_notification(uuid,text) from public, anon, authenticated;
revoke all on function public.finish_charter_notification(uuid,text,uuid,text,boolean,boolean) from public, anon, authenticated;
grant execute on function public.submit_charter_enquiry(jsonb,text,text,jsonb,jsonb) to service_role;
grant execute on function public.claim_charter_notification(uuid,text) to service_role;
grant execute on function public.finish_charter_notification(uuid,text,uuid,text,boolean,boolean) to service_role;

commit;
