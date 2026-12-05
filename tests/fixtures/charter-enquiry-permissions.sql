-- Exercise each legacy writer role and verify the queue, counts and RPC stay private.
begin;
set local role anon;
insert into public.yacht_enquiries (
  client_request_id, yacht_slug, yacht_name, cya_yacht_id, full_name, email, preferred_dates, guest_count, privacy_consent
) values (gen_random_uuid(), 'fixture', 'Fixture', 'test', 'Synthetic Test', 'legacy@example.test', 'Flexible dates', 2, true);
set local role authenticated;
insert into public.yacht_enquiries (
  client_request_id, yacht_slug, yacht_name, full_name, email, preferred_dates, guest_count, privacy_consent
) values (gen_random_uuid(), 'fixture', 'Fixture', 'Synthetic Test', 'legacy@example.test', 'Flexible dates', 2, true);
do $$
begin
  if has_table_privilege('anon', 'public.yacht_enquiries', 'select')
    or has_table_privilege('authenticated', 'public.yacht_enquiries', 'select')
    or has_table_privilege('anon', 'public.charter_enquiry_notifications', 'select')
    or has_table_privilege('authenticated', 'public.charter_enquiry_conversion_counts', 'select')
    or has_function_privilege('anon', 'public.submit_charter_enquiry(jsonb,text,text,jsonb,jsonb)', 'execute')
    or has_function_privilege('authenticated', 'public.claim_charter_notification(uuid,text)', 'execute') then
    raise exception 'Unexpected public charter intake privilege';
  end if;
end;
$$;
rollback;
