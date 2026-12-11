begin;

-- The guest API uses the publishable key. Let it select only the fields in
-- this projection, and only rows that pass the guest policy.
grant select (
  id, yacht_id, yacht_name, cruising_area, image_url, headline, badge, terms,
  booking_deadline, travel_start, travel_end, on_homepage, on_crewed_page, on_yacht_page
) on public.mcc_special_offers to anon;

create policy "Guests may read current published special offers"
on public.mcc_special_offers for select to anon
using (
  status = 'approved'
  and booking_deadline >= (current_timestamp at time zone 'America/Tortola')::date
  and (travel_end is null or travel_end >= (current_timestamp at time zone 'America/Tortola')::date)
  and (on_homepage or on_crewed_page or on_yacht_page)
  and (headline || ' ' || terms) !~* '\m(commissions?|brokers?[[:space:]-]+only|agents?[[:space:]-]+only|fam[[:space:]-]+trip)\M'
  and not (
    (headline || ' ' || terms) ~* '\mbrokers?\M'
    and (headline || ' ' || terms) ~* '\mbonus(es)?\M'
  )
);

create view public.mcc_public_special_offers
with (security_invoker = true) as
select
  id, yacht_id, yacht_name, cruising_area, image_url, headline, badge, terms,
  booking_deadline, travel_start, travel_end, on_homepage, on_crewed_page, on_yacht_page
from public.mcc_special_offers;

revoke all on public.mcc_public_special_offers from public, anon, authenticated, service_role;
grant select on public.mcc_public_special_offers to anon;

notify pgrst, 'reload schema';
commit;
