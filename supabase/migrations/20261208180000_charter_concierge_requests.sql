-- Reuse charter intake, idempotency, quotas and the private delivery outbox.
begin;

alter table public.yacht_enquiries
  alter column full_name drop not null,
  drop constraint yacht_enquiries_enquiry_kind_check,
  drop constraint yacht_enquiries_selection_check,
  add constraint yacht_enquiries_enquiry_kind_check check (enquiry_kind in (
    'general', 'yacht', 'cabin', 'sail-and-stay', 'concierge-availability', 'concierge-hold', 'concierge-shortlist'
  )),
  add constraint yacht_enquiries_name_required_check check (
    full_name is not null or coalesce(enquiry_kind in ('concierge-availability', 'concierge-hold', 'concierge-shortlist'), false)
  ),
  add constraint yacht_enquiries_selection_check check (
    case
      when enquiry_kind = 'general' then
        yacht_slug is null and yacht_name is null and cya_yacht_id is null and cruising_area is not null and charter_type is not null
      when enquiry_kind = 'concierge-shortlist' then
        yacht_slug is null and yacht_name is null and cya_yacht_id is null
      when enquiry_kind in ('concierge-availability', 'concierge-hold') then
        yacht_slug is not null and yacht_name is not null and cya_yacht_id is not null
      else yacht_slug is not null and yacht_name is not null
    end
  );

create or replace function public.submit_charter_enquiry(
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
  insert into public.charter_enquiry_notifications (reference, audience, message)
    values (proposal.client_request_id, 'guest', p_guest_message);
  if proposal.enquiry_kind <> 'concierge-shortlist' then
    insert into public.charter_enquiry_notifications (reference, audience, message)
      values (proposal.client_request_id, 'broker', p_broker_message);
  end if;
  return 'saved';
end;
$$;

commit;
