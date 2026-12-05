# Unified charter enquiries

Review branch `fix/unified-charter-enquiries`, based on verified `origin/collaborate` at `97c1026af6e2f786841a7f1815b3d235ae40eeb4`.

## Design and compatibility

The homepage `#enquire` and `/request-my-yacht-proposal/` share one accessible form. Both post to the same API used by catalogue and managed yachts, BVI Cabin Charter, and BVI Sail & Stay. The general form needs only party size, a destination and charter type or help choosing, contact name, email, and consent to respond. Dates can be flexible. Budget, phone and trip notes are optional. The public reference is a random UUID shared by the enquiry and its email jobs.

The database retains `yacht_enquiries` and its CRM fields. The migration relaxes the yacht-column requirement for general requests and keeps the existing requirement for all other rows, including anonymous legacy inserts. It adds classification, budget, page attribution, a payload fingerprint, and a private notification queue. A service-only RPC saves the enquiry and its two jobs in one transaction. Existing yacht/Cabin/Sail & Stay payloads infer their type from the existing slug. The previous RPC and anonymous/authenticated insert grants remain available. Staff views and integrations that assumed every row had a yacht need to handle a null yacht.

An identical UUID and normalized body replay the original enquiry, including after a lost response. A different body with the same UUID gets a conflict. Account for genuine duplicate enquiries that arrive with different UUIDs in the broker's CRM workflow. The general form holds the original payload in memory on an unconfirmed save so retrying safely resends it. A visitor who closes the page can ask staff to find an enquiry via the private database. No public GET or public lookup exists. Saved requests from the original server RPC retain their existing provider keys and retry behavior. Anonymous legacy rows have no delivery history and require staff review.

## API request and response

`POST /api/yacht-enquiries` accepts `application/json` with a 16 KiB limit. The API trims text and validates the request before any write.

| Field | Contract |
| --- | --- |
| `client_request_id` | Required UUID v4. Create once per logical request and retain it for exact retries. |
| `enquiry_kind` | `general` required for yacht-free requests. Omit for the legacy contract, or send the matching `yacht`, `cabin`, or `sail-and-stay` value. |
| `yacht_slug`, `yacht_name`, `cya_yacht_id` | Omit for general requests. Other requests require a slug and name up to 100 characters. Optional CYA ID up to 64 characters. BVI Cabin uses the `bvi-cabin-charter` slug and a recognised cabin yacht name. |
| `full_name`, `email`, `phone` | Name up to 120 characters and email up to 254 are required. Phone is optional, 5–40 characters when provided. The current BVI Cabin flow still requires a phone. |
| `preferred_dates`, `flexible_dates`, `guest_count` | Required date description up to 200 characters and integer party size from 1 to 100. Optional flex flag. The general form sends “Flexible dates” when no dates are entered. |
| `cruising_area` | Required for general, optional otherwise. Codes are `british-virgin-islands`, `us-virgin-islands`, `st-martin`, `antigua`, `grenadines`, `bahamas`, `other`, and `undecided`. BVI Cabin and Sail & Stay always use the BVI code. |
| `charter_type` | Required for general, optional otherwise. Codes are `crewed`, `bareboat`, `cabin`, `sail-and-stay`, and `undecided`. Dedicated BVI Cabin and Sail & Stay requests use their corresponding types. |
| `budget_usd`, `special_occasion`, `additional_requests` | Optional. Positive whole USD amount up to 100 million, occasion up to 200 characters, notes up to 2,000 characters. |
| `privacy_consent`, `marketing_opt_in` | `privacy_consent: true` is required for handling the request. Existing separate marketing opt-in remains optional. |
| `originating_page`, `submission_page`, `utm_params` | Optional first-party path fields and allowlisted campaign metadata. Existing `landing_page_url` input supplies a path fallback. `lead_source` is derived from validated UTM source or the historical Sail & Stay marker. |

| Status | Body and client behavior |
| --- | --- |
| 200 | `{"saved":true,"reference":"UUID","emailPending":false}` after persistence and provider acceptance of both messages. |
| 202 | Same contract with `emailPending:true` after persistence when any message is still pending, failed or needs review. Cabin replies additionally include `brokerEmailPending` on both success codes, as before. Show the receipt and reference. |
| 400, 403, 413, 415 | Generic `error` string for invalid input, cross-site submission, size or media type. |
| 409 | Reference conflict. Preserve the existing record. |
| 429 | Server-side limit of four new enquiries per email and 12 per Vercel source IP in an hour. `Retry-After: 3600`. An exact replay bypasses the intake limit. |
| 503 | Persistence could not be confirmed. Keep the original payload and reference for a safe retry. |

A request's exact submitted contact details, recipient addresses, and delivery history are excluded from public responses. The API emits only a generic persistence error to server logs.

## Routing and recovery

| Intake | Broker and guest reply-to | Guest acknowledgement |
| --- | --- | --- |
| General, yacht, Sail & Stay | `bookings@mycaribbeancharters.com` | MCC branded HTML and plain text |
| Dedicated BVI Cabin | `booking@mycaribbeancharters.com` | Same MCC design with cabin yacht, dates and reference |

Both routes keep the established bookings sender. A cabin or Sail & Stay preference on the general form stays in general lead intake, where the team can qualify it. The dedicated BVI Cabin route deliberately uses the singular inbox. Confirm both inboxes have active owners and that staff can receive and reply from the Cabin inbox during release acceptance. Code and fixture checks confirm routing. Mailbox ownership, DNS, deliverability and inbox receipt require owner verification.

The broker and guest jobs have independent provider acceptance, attempts and leases. The provider request uses the existing `yacht-proposal` idempotency namespace per audience and the saved template snapshot. Any acceptance recorded by an overlapping legacy deployment is adopted by the new queue. A definitive rejection can be retried after a short cooldown. After an ambiguous response, a 30-second lease prevents concurrent sends and a subsequent attempt uses the same key within 23 hours. Once that safety window expires, staff must reconcile the provider history before resending. Provider acceptance is recorded with the message ID. Authorized inspection reads the provider’s latest event separately. Accepted rows discard the redundant message snapshot.

Use the private Supabase dashboard or an approved database client to find pending jobs. Keep results in the staff workspace.

```sql
select n.reference, e.enquiry_kind, e.created_at, n.audience, n.outcome,
       n.last_attempt_at, n.attempt_count
from public.charter_enquiry_notifications n
join public.yacht_enquiries e on e.client_request_id = n.reference
where n.accepted_at is null
order by e.created_at;
```

For older server enquiries check rows with `enquiry_kind is null`, a non-null `proposal_requester_hash`, and either missing proposal message ID. Their original 23-hour safe retry window starts at creation.

Configure a dedicated `CHARTER_ENQUIRY_RECOVERY_TOKEN` in the server environment. Authorized staff can retry from a trusted terminal. Supply the secret through the staff secret manager or terminal environment.

```sh
curl --fail-with-body --request POST \
  --header "Authorization: Bearer ${CHARTER_ENQUIRY_RECOVERY_TOKEN}" \
  --header "X-Enquiry-Reference: ${CHARTER_ENQUIRY_REFERENCE}" \
  --header "X-Enquiry-Action: retry" \
  "${MCC_SITE_URL}/api/yacht-enquiries/recovery"
```

The recovery response lists `accepted`, `pending`, `failed`, or `needs_review` for each audience. Use `X-Enquiry-Action: inspect` for a read-only check and the last provider event where a message ID and read-capable Resend key are available. Keep the application sending key scoped to its minimum permissions. Use the authorized Resend dashboard if the key cannot retrieve provider events. Inspect accepted events such as delayed or bounced before arranging follow-up. A provider-accepted address should be corrected or confirmed by staff before making new contact.

For `needs_review`, find the message by reference, recipient and send time in Resend. If accepted, record the provider ID and acceptance in the corresponding notification and legacy ID column in one audited staff transaction. If the provider confirms no acceptance, staff can contact the missing audience from the correct approved mailbox and record the outcome against the enquiry. If provider history is inconclusive, escalate to the mailbox owner with the reference. Keep consultation and manual follow-up in the staff CRM. Avoid a new provider send with an expired key and unknown outcome. Assign a queue owner and review cadence before release.

## Attribution and privacy

The first-party navigation context keeps a validated originating path, a destination slug, and five approved campaign keys in memory during site navigation. The homepage proposal link also carries them through an explicit link, which supports a new tab or reload from that link. An arbitrary hard reload on a URL without context starts a new attribution journey. The form accepts `?destination=bahamas` and the other exact cruising-area slugs listed in the contract. Unrecognised, external, and query-bearing paths are ignored. Campaign values use short campaign names and codes. Click IDs, arbitrary query strings, full referrers and contact information are excluded from analytics. Form handling uses no analytics cookie or session storage. Contact information goes to the enquiry database and the approved email recipients.

The private `charter_enquiry_conversion_counts` view counts each new durable enquiry once. It has no third-party destination. Replay, mail failure, and recovery leave the count unchanged. Keep GA/Ads conversion export out of release until MCC has approved a consent-managed integration. Confirm database and email retention, notice wording, and staff access in the release review.

## Migration, rollback and release checklist

- [ ] Have an independent reviewer verify the [migration](../supabase/migrations/20261205170000_unified_charter_enquiries.sql), the form and recovery contract, rate limits, and the routing matrix.
- [ ] Compare production grants and schema read-only with the repository definitions. Confirm the original email delivery migration is present. Update any CRM integrations that require a yacht for every row.
- [ ] Record a database restore point. Apply the migration to staging first and run `npm run build` and `npm run test:enquiry` using isolated fixtures. Review both desktop and mobile evidence.
- [ ] Provision an optional isolated Vercel Preview database with `PREVIEW_ENQUIRY_SUPABASE_URL` and `PREVIEW_ENQUIRY_SUPABASE_SERVICE_ROLE_KEY` after applying the migration there. The preview explicitly ignores production database credentials and disables sending for this endpoint.
- [ ] Confirm server-only Supabase, Resend and recovery credentials, sender-domain configuration, separate inbox ownership, staff queue monitoring, and data retention and privacy acceptance. Test with approved dedicated mailboxes only after authorization.
- [ ] Apply the reviewed SQL to production before deploying the new API. Verify service-only RPC access, unchanged legacy insert privileges, and healthy queue discovery. Release and production browser verification need separate approval.
- [ ] If the UI needs rollback, revert its entry points while leaving the new intake and recovery API deployed. Keep the new schema and saved requests. If the API also needs rollback, pause intake, drain or reconcile queued and ambiguous messages, and preserve the enquiries, classifications, and notification IDs. Confirm ambiguous attempts with the provider before resuming intake. The previous deployment shares the provider key but lacks the new queue’s leases, evidence and staff controls.
- [ ] A physical schema down migration requires owner approval and a backup. Consider it only before any v2 rows exist, after new code is removed and the queue is empty. In that case remove the counts view and three RPCs, drop the queue and the new enquiry constraint and columns, then restore both original yacht `NOT NULL` constraints. Keep the legacy RPC, original status fields and grants. Once new rows exist, retain the forward migration to preserve yacht-free enquiries and their history.

## Future CTA updates

The following links remain follow-up work, subject to their page owners’ approval.

- Destination pages `/destinations/british-virgin-islands`, `/destinations/us-virgin-islands`, `/destinations/st-martin`, `/destinations/bahamas`, `/destinations/grenadines` and `/destinations/antigua`. Point general header and “Contact Our Experts” CTAs to the proposal route with the corresponding destination slug.
- `/charter-yachts` and `/managed-yachts`. Fix the generic header's missing local enquiry target. Keep detail-page yacht-specific forms.
- `/top-5-hidden-gem-destinations-in-the-british-virgin-islands-for-your-next-yacht-charter`, `/best-time-bvi-yacht-charter`, `/bvi-yacht-charter-cost`, and the BVI history article. Review editorial CTA handoff and use the BVI prefill where the intent is a general charter quote.
- `/training`, Day Skipper, Day Skipper St Martin, Offshore Passages, Owner Program and the five NauticEd course pages. Review their training-specific intake and general header CTA under the training assignment.
- Keep dedicated BVI Cabin, Lagoon 620, Ipanema 58, Sail & Stay, and yacht-detail CTAs on their product-specific paths. Review shared header/footer enquiry links by page intent as part of the content migration.

## Review evidence

See the [automated test results and screenshots](../qa-evidence/unified-charter-enquiries/README.md) for the isolated enquiry suite and the existing Chromium fixture checks.
