# MCC Meta conversion tracking

## Baseline audit

- Vercel serves the production domain from `Captinsteve2025/mcc-website`, branch `collaborate`, commit `3ba9370b8b8083c7234835a59c5ca844a337401e` at audit time. The homepage and proposal and privacy routes load GTM `GTM-W8SLH2F`. No legacy Meta code appeared in the deployed homepage bundles or the matching application source.
- A fresh GTM read confirmed published Version 2 has 2 Google tags, 1 Google Ads conversion tag and 10 GA4 event tags. The Default Workspace has the same 13 tags and the five unpublished Meta items listed below. Both snapshots have zero Meta tags. The existing GA4 ID is `G-YPTDLC5HYQ` and the Google Ads ID is `AW-660524989`.
- The shared layout initializes GTM. `src/lib/mcc-tracking.ts` sends the existing enquiry and concierge events through the data layer and deduplicates by event and reference in session storage. The audit found no CMP, explicit advertising consent control or Google Consent Mode defaults in the application. GTM reported the existing Google Ads conversion tag has no additional consent setting. Google tracking is outside the scope of this Meta change.
- The unified enquiry endpoint uses an idempotent Supabase submission RPC, returns confirmed save or replay independently of notification delivery, and supports general, yacht, cabin and Sail & Stay forms. Concierge uses the same RPC with separate shortlist, availability and hold types. The standalone yacht hold endpoint has its own idempotent RPC, which returns `saved` for both initial saves and replays. Vercel already has production Supabase and hold settings. The configuration audit found no Meta token, enable flag or event-ID secret. No secret values were read.

## Tracking ownership

The Next.js application owns browser tracking for **MCC pixel** (`2966243653469550`). The server establishes whether a charter request was saved and issues an opaque event ID for both transports. Direct integration keeps consent and validated receipt handling in the same application.

The draft GTM variable **MCC - Meta Pixel ID** and triggers **MCC - Meta - Production page view**, **MCC - Meta - Website enquiry saved**, **MCC - Meta - Concierge availability saved**, and **MCC - Meta - Courtesy hold saved** are redundant. Keep these entries unused. Attaching Meta tags in GTM would duplicate browser tracking.

| Event | When it is eligible |
| --- | --- |
| `PageView` | Browser only after explicit consent, on the initial public page and after client-side pathname changes. Query and hash changes alone do not generate another view. |
| `Lead` | A first confirmed save from the general or product charter proposal endpoint, a concierge availability or courtesy hold request, or a standalone yacht courtesy hold. Pending email delivery is still a confirmed save. |

Guest-only shortlist requests, training enquiries, failed requests, legacy receipts, and email delivery retries produce no Meta Lead. The standalone hold migration stores only a unique opaque event ID and timestamp to prevent concurrent requests from both claiming a Lead. A tracking claim failure leaves hold intake and notifications operating.

The compact consent prompt appears inline on the initial landing page when the visitor has no saved choice and the URL has both a Meta source and a paid medium. Athena's website ad already uses `utm_source=facebook&utm_medium=paid`. Organic social referrers and `fbclid` alone do not identify paid traffic. The Advertising preferences control remains available below the page content.

The consent cookie lasts 90 days. Declining or withdrawing consent stops browser measurement and clears Meta attribution cookies on the site. Consent is evaluated again on the enquiry request for server-side measurement. Tag setup disables automatic configuration and sends explicit events from a same-origin frame with a fixed URL and no referrer. The application sends no page query strings, visitor-entered fields, contact details or internal IDs. A valid `fbclid` can become a first-party `_fbc` cookie after consent so Meta can attribute ad clicks. CAPI sends approved Meta cookie identifiers, available client IP and user agent, a fixed canonical source URL and the event ID. Actual page paths are deliberately excluded from Meta reports. Review Automatic Advanced Matching and automatic event detection in Events Manager before release.

## Release and acceptance

1. Apply the `meta_hold_lead_claims` and `restrict_meta_hold_claims_service_role` migrations to the approved production Supabase project before enabling tracking. Together they give the service role insert-only access to the tracking table, including on projects with broader default grants. The existing enquiry and hold procedures stay in place.
2. In Vercel Production, provision `META_CONVERSIONS_API_ACCESS_TOKEN` as a sensitive environment variable with access to the existing MCC pixel. Provision `META_EVENT_ID_SECRET` as a separate, stable random secret of at least 32 characters. Set `MCC_META_ENABLED=true` when ready to activate. These values belong in Vercel. Preview deployments are gated off. Deploy the reviewed revision from the production branch.
3. With the campaign still paused, use Events Manager for pixel `2966243653469550` in account `3767154836942647`. In a fresh browser verify that first load and decline send no Meta requests. Grant consent and confirm one browser PageView. Navigate to a different page and back, check one PageView on each transition, and verify that query or hash changes do not generate duplicates. Withdraw consent and verify subsequent Meta traffic stops.
4. For server Test Events, temporarily set `META_TEST_EVENT_CODE` to the code shown in Events Manager and redeploy. Use controlled test enquiries to check a successful charter request, concierge availability, concierge courtesy hold and standalone yacht hold. Match the browser `Lead` event ID to the server `Lead` ID and verify one deduplicated result in Events Manager. Also test validation failure, shortlist, email retry and submission with consent denied. Inspect browser network payloads and GTM Tag Assistant to confirm the existing Google events and conversion still work. Confirm CAPI ingestion in Meta Diagnostics. Fixture checks do not verify vendor ingestion. Remove the test code and redeploy before accepting campaign traffic.
5. Disable `MCC_META_ENABLED` and redeploy to roll back measurement. Charter intake and existing Google tracking continue. CAPI retries transient failures with the original ID and timestamp. An exhausted retry is logged without event data and relies on the browser delivery if it succeeded. There is no persistent CAPI retry queue.

Campaign `120255159947970332` and ad set `120255160015370332` use website `Lead`. Activation of the paused campaign or ad set, the $50 daily budget and Athena are managed separately.
