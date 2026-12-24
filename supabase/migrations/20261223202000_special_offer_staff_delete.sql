-- Apply only to the MCC website database. Keep existing staff RLS and public read policies.
begin;
create policy mcc_special_offer_staff_delete on public.mcc_special_offers
  for delete to authenticated
  using (exists (
    select 1 from public.mcc_special_offer_staff
    where user_id = (select auth.uid())
  ));
grant delete on public.mcc_special_offers to authenticated;
commit;
