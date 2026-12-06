# MCC consent-managed enquiry measurement brief

## Measurement model

Count a website conversion on the first committed general or product enquiry. Use the internal enquiry reference to deduplicate operations and later associate qualification and booking. Treat customer acknowledgement and broker delivery as operational health measures. Separate enquiries, qualified leads, and confirmed bookings before comparing volume or revenue to ad spend.

Capture the validated original path and marketing destination, submission path, selected cruising area, and approved `utm_source`, `utm_medium`, `utm_campaign`, `utm_term` and `utm_content`. Aggregate lead volume, qualification, conversion and confirmed value by campaign/source/medium, product and destination. Document unknown campaigns and unattributed traffic. Keep input fields, guest contacts and trip notes out of measurement. Do not forward full URLs, user-entered values, provider IDs, internal CRM IDs or enquiry references to advertising platforms. An approved random event ID can support deduplication on each platform.

## Platform plan

| Channel | Proposed event and scope |
| --- | --- |
| GA4 | After analytics consent and database save, send `generate_lead` with an approved charter category and contextual paths or campaign codes, stripped of uncontrolled query strings. Capture campaign attribution once per navigation. Avoid duplicate form-submit listeners. |
| Google Ads | Configure one lead conversion with advertising consent, then assess qualified and confirmed booking conversion imports. Use only approved click IDs if MCC later approves a consented storage path, retention and vendor data terms. |
| Meta Pixel and Conversions API | Use an approved consent gate and a common event ID when events are sent by both browser and server. Leave advanced matching and contact data out of this implementation plan. Evaluate server-side sending only after legal and operational approval. |
| Organic SEO | Use Search Console landing-page data and approved first-party enquiry aggregates. Compare regions, page groups and periods with no join to Search Console user identities. Account for click/enquiry timing and unattributed traffic. |
| Reporting | Join only authorised CRM outcomes to the internal enquiry reference. Compare campaign/spend with enquiry, qualification and booking cohorts. Keep customer data out of the reporting export. |

## Consent, testing and rollout

Choose a consent manager and confirm regional defaults, purposes, policy text, retention and revocation. Default analytics and advertising tags to off until affirmative consent where required. Separate form handling and customer contact consent from marketing and ads consent. Review browser storage for attribution. The current app uses a 30-minute, first-party tab context for continuity and approved campaign keys, plus explicit proposal links for context handoff. It uses no analytics vendor for enquiries. Confirm that policy or switch campaign persistence to an explicitly consented path before release if required.

Verify consent granted, denied and revoked, direct landing, tagged traffic, reload, tab navigation, repeated submit, bounced email, provider failure and server retry. Ensure form success and the private durable conversion count work with all optional tracking disabled. Validate test-mode payloads with synthetic records and inspect all outbound requests for personal information. Roll out each platform separately once MCC approves consent, vendor setup and event definitions.
