-- MCC Website only, after the single approved migration commits.
-- Read-only checks. No synthetic production submission occurs here.
begin read only;

do $verify$
declare
  enquiries regclass := to_regclass('public.yacht_enquiries');
  queue regclass := to_regclass('public.charter_enquiry_notifications');
  conversions regclass := to_regclass('public.charter_enquiry_conversion_counts');
  signature text;
  rpc regprocedure;
  role_name text;
begin
  if enquiries is null or queue is null or conversions is null then
    raise exception 'An expected intake, notification or conversion relation is missing';
  end if;
  if (select count(*) from pg_class where oid in (enquiries,queue) and relrowsecurity) <> 2
    or not exists (select 1 from pg_class where oid=conversions and 'security_invoker=true'=any(reloptions))
    or not exists (select 1 from pg_constraint where conrelid=enquiries
      and conname='yacht_enquiries_selection_check' and convalidated)
    or not exists (select 1 from pg_constraint where conrelid=queue
      and contype='f' and confrelid=enquiries and convalidated)
    or exists (select 1 from pg_attribute where attrelid=enquiries
      and attname in ('yacht_slug','yacht_name') and attnotnull and not attisdropped)
    or to_regclass('public.charter_enquiry_notifications_open_idx') is null
  then
    raise exception 'An expected constraint, index or security setting differs';
  end if;

  foreach role_name in array array['anon','authenticated'] loop
    if has_any_column_privilege(role_name,enquiries,'SELECT')
      or has_any_column_privilege(role_name,queue,'SELECT,INSERT,UPDATE')
      or has_table_privilege(role_name,queue,'DELETE')
      or has_any_column_privilege(role_name,conversions,'SELECT')
      or not has_column_privilege(role_name,enquiries,'cya_yacht_id','INSERT')
      or has_column_privilege(role_name,enquiries,'proposal_payload_hash','INSERT')
    then
      raise exception 'Unexpected exposure or missing legacy grant for role %', role_name;
    end if;
  end loop;

  if not has_table_privilege('service_role',queue,'SELECT')
    or not has_table_privilege('service_role',queue,'INSERT')
    or not has_table_privilege('service_role',queue,'UPDATE')
    or not has_table_privilege('service_role',conversions,'SELECT')
  then
    raise exception 'A required service role grant is missing';
  end if;

  foreach signature in array array[
    'public.submit_yacht_proposal_legacy(jsonb,text)',
    'public.submit_yacht_proposal(jsonb,text)',
    'public.submit_charter_enquiry(jsonb,text,text,jsonb,jsonb)',
    'public.claim_charter_notification(uuid,text)',
    'public.finish_charter_notification(uuid,text,uuid,text,boolean,boolean)'
  ] loop
    rpc := to_regprocedure(signature);
    if rpc is null
      or not has_function_privilege('service_role',rpc,'EXECUTE')
      or has_function_privilege('anon',rpc,'EXECUTE')
      or has_function_privilege('authenticated',rpc,'EXECUTE')
      or (select prosecdef from pg_proc where oid=rpc)
      or (
        signature <> 'public.submit_yacht_proposal_legacy(jsonb,text)'
        and not exists (select 1 from pg_proc p cross join lateral unnest(p.proconfig) cfg(setting)
          where p.oid=rpc and translate(cfg.setting,'" ','')='search_path=')
      )
    then
      raise exception 'A required privileged function or grant differs: %', signature;
    end if;
  end loop;
end;
$verify$;

-- Compare the legacy counts with the preflight capture using the same cutover window.
select count(*) filter (where enquiry_kind is null) as legacy_enquiries,
       count(*) filter (where enquiry_kind is null and proposal_broker_email_id is not null) as legacy_broker_ids,
       count(*) filter (where enquiry_kind is null and proposal_guest_email_id is not null) as legacy_guest_ids,
       count(*) filter (where enquiry_kind is not null) as unified_enquiries
from public.yacht_enquiries;

select outcome,count(*) from public.charter_enquiry_notifications group by outcome order by outcome;

select count(*) as retired_envelope_snapshots
from public.charter_enquiry_notifications
where strpos(lower(coalesce(message->>'reply_to','')), 'booking' || '@mycaribbeancharters.com') > 0
   or strpos(lower(coalesce(message->>'from','')), 'booking' || '@mycaribbeancharters.com') > 0
   or exists (
     select 1 from jsonb_array_elements_text(
       case when jsonb_typeof(message->'to')='array' then message->'to' else '[]'::jsonb end
     ) as recipient(address)
     where strpos(lower(recipient.address), 'booking' || '@mycaribbeancharters.com') > 0
   );

-- Zero is expected before an SQL Editor apply is recorded in the ledger.
-- Rerun after the authorised ledger repair. Exactly one row is then expected.
select version,name from supabase_migrations.schema_migrations where version='20261205170000';

commit;
