-- Apply after the cache schema, in the dedicated LOOMA production cache project.
begin;

create function public.record_cya_detail_withdrawal(yacht_id text) returns void
language sql
set search_path = ''
as $$
  insert into public.cya_yacht_detail_cache (cya_id, withdrawn, verified_at)
    values (yacht_id, true, clock_timestamp())
  on conflict (cya_id) do update set payload = null, withdrawn = true,
      verified_at = excluded.verified_at, refresh_token = null, refresh_until = null;
$$;

revoke all on function public.record_cya_detail_withdrawal(text) from public, anon, authenticated;
grant execute on function public.record_cya_detail_withdrawal(text) to service_role;

alter table public.cya_yacht_detail_cache add constraint looma_only
  check (cya_id = '69f33f20b5a1600bf78586e5');

commit;
