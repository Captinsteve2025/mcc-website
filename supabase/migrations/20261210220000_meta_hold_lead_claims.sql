begin;

-- The existing hold intake returns the same status for a new hold and a replay.
-- Only the opaque Meta event ID is stored here, independently of enquiry intake.
create table public.mcc_meta_hold_leads (
  event_id text primary key check (event_id ~ '^[a-f0-9]{64}$'),
  claimed_at timestamptz not null default now()
);

alter table public.mcc_meta_hold_leads enable row level security;
revoke all on public.mcc_meta_hold_leads from public, anon, authenticated;
grant insert on public.mcc_meta_hold_leads to service_role;

commit;
