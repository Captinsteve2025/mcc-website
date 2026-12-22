-- Expand only the verified LOOMA pilot to 20 fixed BVI catamarans.
-- All unlisted yacht IDs remain blocked at the database constraint.
-- The Edge Function independently enforces the same fixed allowlist.
begin;

alter table public.cya_yacht_detail_cache
  drop constraint looma_only;

alter table public.cya_yacht_detail_cache
  add constraint cya_pilot_21_only
  check (cya_id in (
    '69f33f20b5a1600bf78586e5',
    '6a023831ce6b8709506dfeed',
    '6ac94712715ca71bf8c1a0ab',
    '69f33df0b5a1600bf785869e',
    '69f33df2b5a1600bf78586a2',
    '69f3a3393c03330912dcea30',
    '6a023755ce6b8709506dfee5',
    '6a9f1ae9afb16b74d50de80a',
    '69f2eb8c1c2288e109f2bb1e',
    '69f35f85b5a1600bf78587a6',
    '69f36c0cb5a1600bf7858820',
    '69f83a8e8ae166becdd09df5',
    '69fb24a0fe20934fe4dc8aed',
    '6a119ce664cd9efb7826cdc9',
    '69f33f1fb5a1600bf78586e2',
    '69f34f7cb5a1600bf7858727',
    '69ea676b2e21268801ac8ca7',
    '69ea67842e21268801ac8ca8',
    '69f392463c03330912dce919',
    '69f33eb7b5a1600bf78586c2',
    '69f33eb8b5a1600bf78586c3'
  ));

commit;
