-- Run in an isolated database after both Special Offers migrations.
begin;

insert into public.mcc_special_offers (
  yacht_id, yacht_name, headline, terms, status, booking_deadline, travel_end,
  on_homepage, on_crewed_page, on_yacht_page
)
select repeat('a', 24), 'Fixture yacht', headline, terms, status,
  (current_timestamp at time zone 'America/Tortola')::date + booking_days,
  (current_timestamp at time zone 'America/Tortola')::date + travel_days,
  placed, placed, placed
from (values
  ('Approved fixture', 'Public terms', 'approved', 0, null, true),
  ('Draft fixture', 'Private terms', 'draft', 0, null, true),
  ('Withdrawn fixture', 'Withdrawn terms', 'withdrawn', 0, null, true),
  ('Expired fixture', 'Expired booking deadline', 'approved', -1, null, true),
  ('Past travel fixture', 'Expired travel dates', 'approved', 5, -1, true),
  ('Unplaced fixture', 'No placements', 'approved', 5, null, false),
  ('Broker fixture', '<p>A booking <strong>broker</strong> receives a $750 bonus.</p>', 'approved', 5, null, true)
) as fixtures(headline, terms, status, booking_days, travel_days, placed);

set local role anon;

do $$
begin
  if (select array_agg(headline order by headline) from public.mcc_public_special_offers)
      is distinct from array['Approved fixture'] then
    raise exception 'Unexpected guest offer visibility';
  end if;
  if (select array_agg(headline order by headline) from public.mcc_special_offers)
      is distinct from array['Approved fixture'] then
    raise exception 'Guest offer restrictions must also apply to the source table';
  end if;
  if has_column_privilege('anon', 'public.mcc_special_offers', 'created_by', 'select')
    or has_column_privilege('anon', 'public.mcc_special_offers', 'cya_special_id', 'select')
    or has_column_privilege('anon', 'public.mcc_special_offers', 'status', 'select')
    or has_table_privilege('anon', 'public.mcc_special_offers', 'insert,update,delete')
    or has_table_privilege('anon', 'public.mcc_public_special_offers', 'insert,update,delete') then
    raise exception 'Unexpected guest access to private fields or writes';
  end if;
end;
$$;

reset role;
update public.mcc_special_offers set status = 'withdrawn' where headline = 'Approved fixture';
set local role anon;

do $$
begin
  if exists (select 1 from public.mcc_public_special_offers) then
    raise exception 'Withdrawal must remove the offer from the guest feed';
  end if;
end;
$$;

rollback;
