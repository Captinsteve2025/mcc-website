# Charter enquiry release runbook

Use the [frozen-release operator handoff](ops/charter-enquiry/README.md) for the verified migration-history comparison, exact SQL checks, live routing blocker, and administrator sequence.

The [API and recovery contract](unified-charter-enquiries.md), [migration](../supabase/migrations/20261205170000_unified_charter_enquiries.sql), [screenshots and test evidence](../qa-evidence/unified-charter-enquiries/README.md), and [product register](../MCC_PRODUCT_IMPROVEMENT_REGISTER.md) are part of draft PR #3.

## Production database comparison

The Supabase project inventory and read-only catalog queries identified **bolt-native-database-MCC Website**, reference `namxtdeusrcwrwffqxte`, PostgreSQL 17. The queries targeted that project only.

| Item | Observed in production | Proposed |
| --- | --- | --- |
| `yacht_enquiries` | RLS enabled. Yacht slug and name are required. CRM status, assignment, follow-up and booking value already exist. | Permit yacht-free general leads. Keep yacht context required for legacy, yacht, Cabin and Sail & Stay requests. Add classification, optional preferences, page/campaign attribution and payload fingerprint. |
| Public grants | Anonymous and authenticated callers have column-scoped INSERT on 17 form fields, including `cya_yacht_id`. No public SELECT, UPDATE or DELETE was granted. Policy `anon_insert_yacht_enquiries` allows inserts subject to existing constraints. | Preserve the grants until archived clients and the health probe are reconciled. New private columns have no public grant. |
| Legacy intake | `submit_yacht_proposal(jsonb,text)` is present, security invoker, executable by service role and denied to public roles. Email ID and requester hash columns already exist. | Keep compatible entry point and fence unified references from the older sender. Preserve evidence in the existing provider-ID columns. |
| Queue and reports | Unified queue, conversion view and three new RPCs are absent. | RLS and service-only grants on the queue and view. Service-only invoker RPCs with empty search path. The enquiry and both jobs commit together. |
| Indexes | Unique request ID, status, slug, CYA ID, and recent requester and normalized email indexes are present. | Reuse those indexes and add a partial open-notification index. |
| Migration history | The catalog reflects the CYA insert grant and original email delivery migration. Their repository versions `20261125200000` and `20261125203000` were absent from the tracked version list. | Reconcile the catalog and migration history before a production migration. Avoid reapplying already present DDL. |

Current repository callers are the general, catalogue/managed yacht, Cabin and Sail & Stay forms. The site-health probe is the remaining current direct anonymous writer and intentionally submits invalid consent to confirm rejection. Older deployed bundles and external direct writers remain a release dependency. Directory and database scans found no current in-repo CRM webhook writer. Four older yacht rows lack a server intake hash, which is consistent with older direct writes. The separate yacht hold table retains its own submit and email contract.

Server limits use advisory transaction locks on the same request ID, verified Vercel ingress IP and normalized email. A UUID plus matching normalized payload is required to replay a unified enquiry. The public API offers no reference lookup. Service-role clients alone access the queue, and recovery is protected by a separate bearer credential. The legacy insert grant can still create an anonymous row but cannot create email jobs or fetch history. Distributed abuse beyond the per-source limits remains an operations monitoring item.

## Historical routing audit

The read-only audit found **one dedicated Cabin availability enquiry** on **December 5, 2026** Antigua time, from the period when the application used the retired singular alias. Both broker and acknowledgement provider IDs are recorded. In the same audit, five older yacht/other rows were recorded, one with both provider IDs, and four with no server intake marker.

A search for the exact reference in the connected MCC staff mailbox returned one message. This provides evidence of a staff mailbox copy. The database showed no assigned broker or status change for that enquiry. The approved bookings inbox and a Resend account with delivery-history access were unavailable in this review. The original recipient, Resend delivery or bounce, guest receipt, and staff handling therefore require confirmation with the provider, bookings inbox and CRM. Provider IDs show acceptance and do not by themselves establish that a message arrived.

Staff can open the following report inside the verified project’s SQL Editor with read-only access. Keep the row and message IDs in staff systems.

```sql
begin read only;
select client_request_id as reference,
       created_at at time zone 'America/Antigua' as submitted_at,
       case
         when additional_requests like 'Request: Broker-reviewed cabin hold%' then 'cabin hold'
         when additional_requests like 'Request: Callback%' then 'cabin callback'
         else 'cabin enquiry'
       end as enquiry_type,
       proposal_broker_email_id as broker_provider_id,
       proposal_guest_email_id as acknowledgement_provider_id,
       status,
       assigned_broker is not null as broker_assigned
from public.yacht_enquiries
where yacht_slug = 'bvi-cabin-charter'
order by created_at;
commit;
```

1. Assign one staff owner per reference. In Resend, inspect both recorded message IDs and record actual recipient, last event and time. Check the approved bookings mailbox, any forwarded staff copy, and the CRM for an existing lead, response or booking.
2. Preserve original reference, dates, historical recipients, provider IDs and status. Record the evidence in a restricted CRM note with the owner, date, and decision.
3. If staff already handled it, record that fact. If it needs action, have the authorised owner triage the original enquiry through the approved mailbox or existing lead record. Send a new guest message only when explicitly authorised and after checking for prior receipt. Keep any new provider ID as follow-up history.
4. Snapshots with the retired address or an unapproved envelope go to `needs_review`. Preserve evidence before any operator reconciliation. The public replay and staff retry paths never send historical records outside the unified queue. Accepted unified sends keep their ID and clear the redundant snapshot. Ambiguous sends past the provider window require case-by-case staff review.

## CRM and reporting compatibility

The repository writes the operational lead and conversion data in Supabase. Existing Supabase inspections and the email workflow are the only confirmed consumers of this table. The accessible Zapier workflows were Crew App/QuickBooks workflows. The review did not establish an MCC Website intake flow in an external CRM. A full workspace automation, staff spreadsheet, Resend and CRM integration inventory requires owner access.

For every confirmed external reader, check that a general lead accepts null yacht fields, preserves the unique reference, reads `charter_type`, `cruising_area`, `budget_usd`, `originating_page`, `submission_page`, `marketing_destination` and approved UTMs, and treats broker and guest IDs independently. Keep the legacy URL field during transition. Mask contact details in operational alerts. Validate a fixture against any automation before switching it. The [staff dashboard brief](charter-enquiry-staff-dashboard.md) defines ownership boundaries with the CRM.

## Configure the Vercel review environment

1. Use an existing non-production Supabase project where possible. In its dashboard verify the project reference differs from the live website and Crew App projects. Apply the reviewed migration only to that isolated project and use synthetic records.
2. In Vercel project **mcc-website → Settings → Environment Variables**, create `PREVIEW_ENQUIRY_SUPABASE_URL` with the canonical `https://<non-production-reference>.supabase.co` URL. Save `PREVIEW_ENQUIRY_SUPABASE_SERVICE_ROLE_KEY` as a sensitive Preview-only value scoped to `fix/unified-charter-enquiries`. Verify automatic Vercel system variables are available. Keep the production secret scope separate.
3. Store the dedicated `CHARTER_ENQUIRY_RECOVERY_TOKEN` in the approved staff secret manager. Scope its production value to Production and use a different Preview-only `PREVIEW_ENQUIRY_RECOVERY_TOKEN` if staff inspection is needed there. Use a random secret of at least 32 bytes and rotate on staff access changes. Keep the Resend key send-scoped and use its dashboard for history if the key lacks read permission.
4. Redeploy only the branch preview and confirm the expected Git SHA. Use a synthetic form request and verify the isolated row and pending jobs. Preview suppresses Resend, ignores inherited intake credentials, rejects the canonical production Supabase project URL, and disables separate yacht-hold writes. With missing preview setup the intake fails closed.

## Controlled mailbox acceptance

Run only after explicit authorisation on the reviewed release, with a named test owner, a synthetic guest mailbox approved for receipt, and the approved MCC bookings inbox. Record UTC timestamp, reference, classification, origin and selected area, product/yacht context, both provider IDs, provider events, actual receipt times, and send counts in the restricted release record. Verify exactly one durable enquiry and at most one accepted message per audience. Every message carries the reference and its guest reply-to is the approved bookings inbox.

| Case | Expected classification and context |
| --- | --- |
| General Bahamas | General charter, Bahamas, no operational yacht |
| General USVI | General charter, US Virgin Islands, no operational yacht |
| Individual yacht | Yacht enquiry with actual fixture-selected vessel |
| Captain-only | Captain-only subject, selected area and party size |
| Bareboat | Bareboat subject and selected area |
| BVI Cabin | Dedicated Cabin enquiry, BVI, cabin yacht |
| Cabin hold | Cabin hold subject and selected departure. Status remains a request for review. |
| Sail & Stay | Sail & Stay, BVI, itinerary and product context |
| Broker failure | Synthetic failure, durable receipt, broker pending. Recovery sends only broker. |
| Guest acknowledgement failure | Synthetic failure, durable receipt, guest pending. Recovery sends only guest. |

Induce failures in the isolated environment with fixture controls unless MCC explicitly approves a restricted failure test setup. A live production mailbox test checks both real deliveries without intentionally interrupting live enquiries.

## Release order and rollback

1. Confirm that PR #2 has independent approval, is merged and verified. Integrate that baseline into PR #3, preserving the migration framework, agent instructions and both register entries. Rerun typecheck, lint, build and the full browser and isolated enquiry suites. Verify the gallery fix in CI and review a preview for the exact new head.
2. Finish PR #3’s independent technical review and visual approval. Confirm production project identity and a restore point, schema and migration-history reconciliation, legacy reader/writer and CRM compatibility, privacy and retention, a queue owner, the approved inbox and sender identity, and emergency intake controls.
3. Obtain explicit SQL approval. Apply the reviewed DDL to the website project in the agreed release window. Verify the function ACLs, RLS, notification queue and legacy compatibility. Existing legacy traffic can continue until the new build takes over. Keep any interim historical Cabin traffic in the reconciliation scope.
4. Obtain separate approval to integrate PR #3. Release only the reviewed commit to `collaborate` and verify Vercel serves the exact revision. Authorise and run the mailbox acceptance plan and record evidence.
5. If intake must pause, set `CHARTER_ENQUIRY_INTAKE_PAUSED=true` and redeploy the reviewed application with the approved deployment controls. The public intake returns a retryable HTTP 503. Keep the staff read/recovery route on the reviewed build. Maintain the homepage’s truthful guidance and approved mailbox fallback.
6. Roll back the application only to a build with approved routing, or keep the public intake blocked during rollback. Keep all schema, references, enquiries, message IDs and queued work. Preserve ambiguous jobs while the queue owner reconciles provider history. Resume intake and recovery after verifying the safe build and reconciling open attempts. Physical schema removal and destructive rollback are outside this plan.
