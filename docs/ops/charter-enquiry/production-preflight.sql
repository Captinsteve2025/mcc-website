-- MCC Website only. Confirm the dashboard project reference out of band.
-- Run before the frozen unified migration. This transaction is read only.
begin read only;

do $verify$
declare
  enquiries regclass := to_regclass('public.yacht_enquiries');
  legacy_rpc regprocedure := to_regprocedure('public.submit_yacht_proposal(jsonb,text)');
begin
  if enquiries is null or legacy_rpc is null then
    raise exception 'Missing the legacy enquiry table or intake RPC';
  end if;
  if to_regclass('public.charter_enquiry_notifications') is not null
    or to_regclass('public.charter_enquiry_conversion_counts') is not null
    or to_regprocedure('public.submit_yacht_proposal_legacy(jsonb,text)') is not null
    or to_regprocedure('public.submit_charter_enquiry(jsonb,text,text,jsonb,jsonb)') is not null
    or to_regprocedure('public.claim_charter_notification(uuid,text)') is not null
    or to_regprocedure('public.finish_charter_notification(uuid,text,uuid,text,boolean,boolean)') is not null
    or exists (select 1 from pg_attribute where attrelid=enquiries and attname='enquiry_kind' and not attisdropped)
  then
    raise exception 'Unified objects already exist or schema is partially migrated. Stop and reconcile';
  end if;
  if not (select relrowsecurity from pg_class where oid=enquiries)
    or has_any_column_privilege('anon',enquiries,'SELECT')
    or has_any_column_privilege('authenticated',enquiries,'SELECT')
    or not has_column_privilege('anon',enquiries,'cya_yacht_id','INSERT')
    or not has_column_privilege('authenticated',enquiries,'cya_yacht_id','INSERT')
    or not (select rolbypassrls from pg_roles where rolname='service_role')
  then
    raise exception 'Existing RLS or grant expectations differ';
  end if;
  if not has_function_privilege('service_role',legacy_rpc,'EXECUTE')
    or has_function_privilege('anon',legacy_rpc,'EXECUTE')
    or has_function_privilege('authenticated',legacy_rpc,'EXECUTE')
  then
    raise exception 'Legacy RPC permissions differ';
  end if;
  if (select count(*) from pg_attribute where attrelid=enquiries and attname in
      ('proposal_requester_hash','proposal_broker_email_id','proposal_guest_email_id') and not attisdropped) <> 3
    or (select count(*) from pg_attribute where attrelid=enquiries and attname in
      ('yacht_slug','yacht_name') and attnotnull and not attisdropped) <> 2
    or to_regclass('public.yacht_proposals_requester_created_idx') is null
    or to_regclass('public.yacht_proposals_email_created_idx') is null
    or not exists (select 1 from pg_constraint
      where conrelid=enquiries and contype='u'
        and pg_get_constraintdef(oid)='UNIQUE (client_request_id)')
  then
    raise exception 'Legacy enquiry columns or index prerequisites differ';
  end if;
end;
$verify$;

-- Capture these aggregates before and after in the agreed cutover window.
select count(*) as enquiries,
       count(*) filter (where proposal_broker_email_id is not null) as broker_ids,
       count(*) filter (where proposal_guest_email_id is not null) as guest_ids
from public.yacht_enquiries;

select version,name from supabase_migrations.schema_migrations
where version in ('20261125193000','20261125200000','20261125203000',
  '20261125210000','20261127140000','20261205161753','20261205170000')
order by version;

commit;
