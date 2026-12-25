-- Run only in an isolated database after the three Special Offers migrations.
begin;
insert into auth.users(id) values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
insert into public.mcc_special_offer_staff(user_id) values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');

set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
do $$
declare
  original uuid;
  revision timestamptz;
  replacement uuid;
begin
  insert into public.mcc_special_offers(yacht_id, yacht_name, cya_special_id, headline, terms, status, booking_deadline)
    values ('aaaaaaaaaaaaaaaaaaaaaaaa', 'Fixture', '1234', 'Test offer', 'Test terms', 'approved', current_date + 30)
    returning id, updated_at into original, revision;

  begin
    insert into public.mcc_special_offers(yacht_id, yacht_name, cya_special_id, headline)
      values ('aaaaaaaaaaaaaaaaaaaaaaaa', 'Fixture', '1234', 'Duplicate');
    raise exception 'Duplicate import was accepted';
  exception when unique_violation then null;
  end;

  delete from public.mcc_special_offers where id = original and updated_at = revision - interval '1 second';
  if found then raise exception 'Stale revision deleted the offer'; end if;
  perform set_config('request.jwt.claim.sub', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', true);
  delete from public.mcc_special_offers where id = original and updated_at = revision;
  if found then raise exception 'Non-staff user deleted an offer'; end if;

  perform set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', true);
  delete from public.mcc_special_offers where id = original and updated_at = revision;
  if not found then raise exception 'Staff delete failed'; end if;
  insert into public.mcc_special_offers(yacht_id, yacht_name, cya_special_id, headline, terms)
    values ('aaaaaaaaaaaaaaaaaaaaaaaa', 'Fixture', '1234', 'Test offer', 'Test terms')
    returning id into replacement;
  if original = replacement or not exists (
    select 1 from public.mcc_special_offers where id = replacement and status = 'draft'
  ) then raise exception 'Reimport did not create a fresh draft'; end if;
end;
$$;

set local role anon;
do $$
begin
  if exists (select 1 from public.mcc_public_special_offers where yacht_id = 'aaaaaaaaaaaaaaaaaaaaaaaa')
  then raise exception 'Deleted offer or reimported draft was visible'; end if;
end;
$$;

set local role authenticated;
update public.mcc_special_offers set status = 'approved', booking_deadline = current_date + 30
  where yacht_id = 'aaaaaaaaaaaaaaaaaaaaaaaa' and cya_special_id = '1234';
set local role anon;
do $$
begin
  if (select count(*) from public.mcc_public_special_offers where yacht_id = 'aaaaaaaaaaaaaaaaaaaaaaaa') <> 1
  then raise exception 'Reapproval should expose exactly one offer'; end if;
end;
$$;
rollback;
