begin;

-- Supabase projects may grant the service role full access to new tables by default.
revoke all on table public.mcc_meta_hold_leads from service_role;
grant insert on table public.mcc_meta_hold_leads to service_role;

commit;
