# Unified charter enquiries

Review branch `fix/unified-charter-enquiries`, based on verified `origin/collaborate` at `97c1026af6e2f786841a7f1815b3d235ae40eeb4`.

## Design and compatibility

The homepage `#enquire` and `/request-my-yacht-proposal/` share one accessible form. Both post to the same API used by catalogue and managed yachts, BVI Cabin Charter, and BVI Sail & Stay. The general form needs only party size, a destination and charter type or help choosing, contact name, email, and consent to respond. Dates can be flexible. Budget, phone, preferred yacht, adult and child counts, occasion, and trip notes are optional. The guest can change the prefilled area or yacht. The public reference is a random UUID shared by the enquiry and its email jobs.

The database retains `yacht_enquiries` and its CRM fields. The migration relaxes the yacht-column requirement for general requests and keeps the existing requirement for all other rows, including anonymous legacy inserts. It adds classification, budget, page attribution, a payload fingerprint, and a private notification queue. A service-only RPC saves the enquiry and its two jobs in one transaction. Existing yacht/Cabin/Sail & Stay payloads infer their type from the existing slug. The previous RPC stays compatible with legacy callers and rejects references already owned by the new queue. Anonymous/authenticated insert grants remain available. Staff views and integrations that assumed every row had a yacht need to handle a null yacht.

An identical UUID and normalized body replay the original enquiry, including after a lost response. A different body with the same UUID gets a conflict. Account for genuine duplicate enquiries that arrive with different UUIDs in the broker's CRM workflow. The general form holds the original payload in memory on an unconfirmed save so retrying safely resends it. A visitor who closes the page can ask staff to find an enquiry via the private database. No public GET or public lookup exists. The new queue retains the existing per-audience provider key namespace. Legacy server rows expose recorded acceptance to authorised recovery and require staff reconciliation for missing or misrouted notifications. Anonymous legacy rows have no provider history.

## API request and response

`POST /api/yacht-enquiries` accepts `application/json` with a 16 KiB limit. The API trims text and validates the request before any write.

| Field | Contract |
| --- | --- |
| `client_request_id` | Required UUID v4. Create once per logical request and retain it for exact retries. |
| `enquiry_kind` | `general` required for yacht-free requests. Omit for the legacy contract, or send the matching `yacht`, `cabin`, or `sail-and-stay` value. |
| `yacht_slug`, `yacht_name`, `cya_yacht_id` | Omit for general requests. Other requests require a slug and name up to 100 characters. Optional CYA ID up to 64 characters. BVI Cabin uses the `bvi-cabin-charter` slug and a recognised cabin yacht name. |
| `full_name`, `email`, `phone` | Name up to 120 characters and email up to 254 are required. Phone is optional, 5–40 characters when provided. The current BVI Cabin flow still requires a phone. |
| `preferred_dates`, `flexible_dates`, `guest_count` | Date description up to 200 characters and integer party size from 1 to 100. Optional flex flag. Legacy product requests supply a date description. The general form sends “Flexible dates” when no dates are entered. |
| `cruising_area` | Required for general, optional otherwise. Codes are `british-virgin-islands`, `us-virgin-islands`, `st-martin`, `antigua`, `grenadines`, `bahamas`, `other`, and `undecided`. BVI Cabin and Sail & Stay always use the BVI code. |
| `charter_type` | Required for general, optional otherwise. Codes are `crewed`, `captain-only`, `bareboat`, `cabin`, `sail-and-stay`, and `undecided`. Dedicated BVI Cabin and Sail & Stay requests use their corresponding types. |
| `budget_usd`, `special_occasion`, `additional_requests` | Optional. Positive whole USD amount up to 100 million, occasion up to 200 characters, notes up to 2,000 characters. |
| `adult_count`, `child_count` | Optional integers. Each is between zero and party size. If both are provided, their sum must equal party size. |
| `preferred_yacht`, `preferred_yacht_id` | Optional name up to 100 characters and managed slug or CYA ID. The server resolves known IDs and takes the registered name. A free-text preference can still be saved if a record is unavailable. The operational yacht columns remain null for general leads. |
| `cabin_request` | Dedicated Cabin only. `enquiry`, `hold` or `callback`. Older forms are supported by recognising their request prefix. |
| `marketing_destination` | Optional original destination code, kept independently of the selected `cruising_area`. |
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

Every broker notification and customer reply-to uses `bookings@mycaribbeancharters.com`. The sender remains `My Caribbean Charters <bookings@mycaribbeancharters.com>`. Broker subjects classify general charter, yacht, captain-only, bareboat, dedicated Cabin enquiry, Cabin hold, Cabin callback, and Sail & Stay. A general lead with a Cabin or Sail & Stay preference remains a general request. Both messages carry the enquiry reference.

The broker and guest jobs have independent provider acceptance, attempts and leases. The provider request uses the existing `yacht-proposal` idempotency namespace per audience and the saved template snapshot. A prior acceptance already recorded for the same reference is adopted without a further send. The legacy RPC fences newly queued references. A snapshot with a retired recipient or mismatched broker/reply-to is retained with `needs_review` and is held before delivery. A definitive rejection can be retried after a short cooldown. After an ambiguous response, a 30-second lease prevents concurrent sends and a subsequent attempt uses the same key within 23 hours. Once that safety window expires, staff must reconcile the provider history before resending. Provider acceptance is recorded with the message ID. Authorized inspection reads the provider’s latest event separately. Accepted rows discard the redundant message snapshot.

Use the private Supabase dashboard or an approved database client to find pending jobs. Keep results in the staff workspace.

```sql
select n.reference, e.enquiry_kind, e.created_at, n.audience, n.outcome,
       n.last_attempt_at, n.attempt_count
from public.charter_enquiry_notifications n
join public.yacht_enquiries e on e.client_request_id = n.reference
where n.accepted_at is null
order by e.created_at;
```

For older server enquiries check rows with `enquiry_kind is null`, a non-null `proposal_requester_hash`, and either missing proposal message ID. Historical records are reconciled manually and are excluded from automatic delivery attempts. See the [staff audit and reconciliation procedure](charter-enquiry-release.md#historical-routing-audit).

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

The first-party navigation context keeps a validated originating path, the original marketing destination, five approved UTM keys and any selected public yacht context in the current tab for up to 30 minutes. The proposal link carries the same approved fields explicitly for a new tab. Unrelated direct entries begin a new journey. New tabs opened from an untagged URL without a carried context or referrer can start a new journey. The user’s selected cruising area is submitted separately. The form accepts an exact area slug such as `?destination=bahamas` and a verified `yacht` slug or CYA ID. Customer data and form fields stay out of browser storage and analytics. Third-party conversion tracking awaits the [consent-managed measurement brief](charter-enquiry-measurement.md).

The private `charter_enquiry_conversion_counts` view counts each new durable enquiry once, including enquiries with pending email. A replay, mail failure or recovery leaves the count unchanged.

## Release and review

See the [production schema audit, deployment and rollback checklist, and mailbox acceptance plan](charter-enquiry-release.md), plus the [staff dashboard brief](charter-enquiry-staff-dashboard.md).

## Future CTA updates

The following links remain follow-up work, subject to their page owners’ approval.

- Destination pages `/destinations/british-virgin-islands`, `/destinations/us-virgin-islands`, `/destinations/st-martin`, `/destinations/bahamas`, `/destinations/grenadines` and `/destinations/antigua`. Point general header and “Contact Our Experts” CTAs to the proposal route with the corresponding destination slug.
- `/charter-yachts` and `/managed-yachts`. Fix the generic header's missing local enquiry target. Keep detail-page yacht-specific forms.
- `/top-5-hidden-gem-destinations-in-the-british-virgin-islands-for-your-next-yacht-charter`, `/best-time-bvi-yacht-charter`, `/bvi-yacht-charter-cost`, and the BVI history article. Review editorial CTA handoff and use the BVI prefill where the intent is a general charter quote. The history article currently links to the existing contact page and general information mailbox. Its charter CTA needs the approved proposal link when the page owner updates it.
- `/training`, Day Skipper, Day Skipper St Martin, Offshore Passages, Owner Program and the five NauticEd course pages. Review their training-specific intake and general header CTA under the training assignment. The course paths are `/training/nauticed/bareboat-charter-master`, `/training/nauticed/captain-rank`, `/training/nauticed/catamaran-sailing-confidence`, `/training/nauticed/skipper-large-powerboat`, and `/training/nauticed/slc-license`.
- Keep dedicated BVI Cabin, Lagoon 620, Ipanema 58, Sail & Stay, and yacht-detail CTAs on their product-specific paths. Review shared header/footer enquiry links by page intent as part of the content migration.

### CTA instructions for content agents

Use a first-party link such as `/request-my-yacht-proposal/?destination=bahamas&origin=%2Fyour-page%2F` on the general proposal CTA. Use `destination=us-virgin-islands`, `british-virgin-islands`, `st-martin` or another approved code where the itinerary has an unambiguous primary region. Use no destination default for broad multi-region commercial pages. Use `yacht` only for an established managed-yacht slug or the verified full CYA ID. Keep existing public URLs, headings, metadata and canonical links. Dedicated Cabin and Sail & Stay availability and hold CTAs retain their product forms.

| Assigned page | Prefill guidance |
| --- | --- |
| Bahamas Yacht Charters | Bahamas |
| US Virgin Islands Yacht Charters | US Virgin Islands |
| Seven-Day BVI Sailing Itinerary | British Virgin Islands |
| Seven-Night Exumas Sailing Itinerary | Bahamas |
| All-Inclusive Crewed Yacht Charters and Caribbean Yacht Charters | Leave destination open unless the CTA is attached to a specific region |
| St Martin, St Barths and Anguilla | St Martin for the regional journey |
| BVI Bareboat Charters and BVI Managed Yachts | British Virgin Islands, retain any separate vessel-specific CTA |
| BVI Yacht Charter Pricing Guide | Lady owns the page. British Virgin Islands is the proposal default after her approval |

## Review evidence

See the [automated test results and screenshots](../qa-evidence/unified-charter-enquiries/README.md) for the isolated enquiry suite and the existing Chromium fixture checks.
