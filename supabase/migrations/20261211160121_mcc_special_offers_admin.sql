begin;

create table public.mcc_special_offer_staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);

create table public.mcc_special_offers (
  id uuid primary key default gen_random_uuid(),
  yacht_id text not null check (yacht_id ~ '^[a-f0-9]{24}$'),
  yacht_name text not null check (char_length(btrim(yacht_name)) between 1 and 120),
  cruising_area text not null default '' check (char_length(cruising_area) <= 500),
  image_url text check (image_url ~ '^https://' and char_length(image_url) <= 2048),
  cya_special_id text check (char_length(cya_special_id) between 1 and 200),
  headline text not null check (char_length(btrim(headline)) between 1 and 120),
  badge text not null default 'Special Offer' check (char_length(btrim(badge)) between 1 and 48),
  terms text not null default '' check (char_length(terms) <= 6000),
  booking_deadline date,
  travel_start date,
  travel_end date,
  on_homepage boolean not null default false,
  on_crewed_page boolean not null default true,
  on_yacht_page boolean not null default true,
  status text not null default 'draft' check (status in ('draft', 'approved', 'withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  updated_by uuid default auth.uid() references auth.users(id) on delete set null,
  unique (yacht_id, cya_special_id),
  check (travel_end >= travel_start),
  check (status <> 'approved' or (booking_deadline is not null and btrim(terms) <> ''))
);

alter table public.mcc_special_offer_staff enable row level security;
alter table public.mcc_special_offers enable row level security;

revoke all on public.mcc_special_offer_staff, public.mcc_special_offers from public, anon, authenticated, service_role;
grant select (user_id) on public.mcc_special_offer_staff to authenticated;
grant select on public.mcc_special_offers to authenticated;
grant insert (
  yacht_id, yacht_name, cruising_area, image_url, cya_special_id, headline, badge, terms,
  booking_deadline, travel_start, travel_end, on_homepage, on_crewed_page, on_yacht_page, status
) on public.mcc_special_offers to authenticated;
grant update (
  yacht_id, yacht_name, cruising_area, image_url, cya_special_id, headline, badge, terms,
  booking_deadline, travel_start, travel_end, on_homepage, on_crewed_page, on_yacht_page, status
) on public.mcc_special_offers to authenticated;

create policy "Staff may check their membership"
on public.mcc_special_offer_staff for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Staff may read offers"
on public.mcc_special_offers for select to authenticated
using (exists (select 1 from public.mcc_special_offer_staff where user_id = (select auth.uid())));

create policy "Staff may create offers"
on public.mcc_special_offers for insert to authenticated
with check (exists (select 1 from public.mcc_special_offer_staff where user_id = (select auth.uid())));

create policy "Staff may edit offers"
on public.mcc_special_offers for update to authenticated
using (exists (select 1 from public.mcc_special_offer_staff where user_id = (select auth.uid())))
with check (exists (select 1 from public.mcc_special_offer_staff where user_id = (select auth.uid())));

create function public.mcc_touch_special_offer()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  new.updated_by := coalesce(auth.uid(), new.updated_by);
  return new;
end;
$$;

revoke all on function public.mcc_touch_special_offer() from public, anon, authenticated, service_role;

create trigger mcc_touch_special_offer
before update on public.mcc_special_offers
for each row execute function public.mcc_touch_special_offer();

commit;
