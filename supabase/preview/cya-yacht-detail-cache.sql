-- Apply only to the isolated CYA Preview database.
begin;

create table public.cya_yacht_detail_cache (
  cya_id text primary key check (cya_id ~ '^[a-f0-9]{24}$'),
  payload jsonb check (payload is null or jsonb_typeof(payload) = 'object'),
  verified_at timestamptz,
  withdrawn boolean not null default false,
  refresh_token uuid,
  refresh_until timestamptz
);

create table public.cya_detail_refresh_budget (
  singleton boolean primary key default true check (singleton),
  next_at timestamptz not null default '-infinity'
);

insert into public.cya_detail_refresh_budget default values;
alter table public.cya_yacht_detail_cache enable row level security;
alter table public.cya_detail_refresh_budget enable row level security;
revoke all on public.cya_yacht_detail_cache, public.cya_detail_refresh_budget from public, anon, authenticated;
grant select, insert, update on public.cya_yacht_detail_cache to service_role;
grant select, update on public.cya_detail_refresh_budget to service_role;

create function public.claim_cya_detail_refresh(yacht_id text) returns uuid
language plpgsql
set search_path = ''
as $$
declare
  token uuid := gen_random_uuid();
  granted_at timestamptz := clock_timestamp();
begin
  -- Serialize refresh claims across instances and leave room for other CYA traffic.
  perform 1 from public.cya_detail_refresh_budget where singleton for update;
  if exists (select 1 from public.cya_detail_refresh_budget where next_at > granted_at) then
    return null;
  end if;

  insert into public.cya_yacht_detail_cache as cache (cya_id, refresh_token, refresh_until)
    values (yacht_id, token, granted_at + interval '1 minute')
  on conflict (cya_id) do update
    set refresh_token = excluded.refresh_token, refresh_until = excluded.refresh_until
    where (cache.refresh_until is null or cache.refresh_until <= granted_at)
      and (cache.verified_at is null or cache.verified_at <= granted_at - interval '5 minutes');

  if not found then return null; end if;
  update public.cya_detail_refresh_budget set next_at = granted_at + interval '3 seconds' where singleton;
  return token;
end;
$$;

create function public.save_cya_detail_refresh(yacht_id text, refresh_token uuid, listing jsonb, is_withdrawn boolean)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  update public.cya_yacht_detail_cache as cache
    set payload = listing, verified_at = clock_timestamp(), withdrawn = is_withdrawn,
        refresh_token = null, refresh_until = null
    where cache.cya_id = yacht_id and cache.refresh_token = save_cya_detail_refresh.refresh_token
      and cache.refresh_until > clock_timestamp();
  return found;
end;
$$;

revoke all on function public.claim_cya_detail_refresh(text), public.save_cya_detail_refresh(text, uuid, jsonb, boolean)
  from public, anon, authenticated;
grant execute on function public.claim_cya_detail_refresh(text), public.save_cya_detail_refresh(text, uuid, jsonb, boolean)
  to service_role;

commit;
