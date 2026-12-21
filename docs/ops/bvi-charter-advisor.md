# BVI Charter Advisor review

## Soft launch on 20 December 2026

[PR #92](https://github.com/Captinsteve2025/mcc-website/pull/92) shipped at `33029ff4465021df65a320f50ef5b80637b351a1` on the www domain after Steve approved a public soft launch. The normal production build passed the authenticated LOOMA check. The [Advisor](https://www.mycaribbeancharters.com/bvi-charter-advisor) and Facebook-tagged variant returned 200 with the same canonical and the full homepage footer. The shared page stayed noindex. Production had live inventory and the expert form. Live Chat was a subsequent request.

## Review the original PR #92 Preview

Use the deployment for the exact PR head. Visit `/bvi-charter-advisor?utm_source=facebook&utm_medium=community&utm_campaign=bvi&utm_content=group&utm_term=sailing`. Use test data only. This review does not authorize a production release, chat activation or a real enquiry.

1. On a clean browser, open **Find My Perfect Yacht**. BVI and crewed are preselected. Choose six guests. Leave dates blank for the widest example set. Review the rate basis and the availability warning. Set the weekly trip budget to USD 30,000 to narrow the examples to AQUANIMITY. Remove the budget to see more.
2. Save two or three yachts. Open a yacht, reload, then use **Favourites**. Change the destination and return. Changes to filters should leave the hearts intact. Check empty results for the Bahamas in the example set.
3. Select two names, compare, copy a link and open it in another authorized browser. Preview access rules still apply. Only selected yachts should appear. Removing a heart on the comparison removes it from this browser.
4. Prepare **Enquire about selected yachts**. Verify names, trip details and editable dates. **Talk to a Charter Expert** opens the existing MCC form with telephone and email alternatives while chat is off. The branch Preview has no isolated database. Stop before sending. Submissions fail closed and no email is delivered.
5. Compare the footer with the homepage. Check the reviews, social links, charter styles, destinations, contact details, memberships, privacy policy and login.
6. Explore a yacht. The managed fallback shows verified roster details and a hold warning when the live catalogue is unavailable. With CYA configured, the existing detail-page hold action asks for a specific yacht and exact dates. Preview blocks both hold endpoints. A request never reserves inventory.

### Data boundaries

- The branch Preview lacks CYA access. Only this Git branch on Vercel Preview with both catalogue settings absent can show the four labelled examples. These use the public MCC roster, original CYA photo URLs, areas, guest schedules and season windows checked on 20 December 2026 for AQUANIMITY, ATLAS, ATHENA and ESCAPADE. No live calendar is implied. Date, style or amenity filters can return no matches. Ordinary catalogue searches still use their normal unavailable state.
- The same concierge candidate, ranking and price code handles the examples. The regular search still uses CYA, its detail limits and calendar checks. With a USD budget, the Advisor hides published prices in other currencies. For seven nights it uses the published group rate first, then excludes higher USD starting prices if the group rate is missing. A lower starting rate cannot confirm the group price. No currency conversion or nightly proration is applied. Other durations and missing rates require a quote. A partial search cannot establish availability. The existing local interpreter works without the optional model.
- Six distinct `cya:` IDs fit in browser storage. The MCC-managed pages use their verified CYA mapping. Disabled storage falls back to memory. An invalid, hidden or removed listing cannot be signed. A temporary outage is retryable. Refreshing or changing the selection obtains current details through the existing client, with a 4 KiB request cap, a nine-second read timeout and a per-instance limit of 48 listing reads per minute per Vercel client address. This supplements the shared CYA controls.
- Public links carry an expiring, signed ID list in the URL fragment. The server verifies it, re-resolves the records and returns a read-only view. Anyone who holds the link and can access the site can see these yacht choices for seven days. No personal details, UTM values, trip text, customer references or mail payloads are included. Private 24-hour signatures for selected yachts are distinct from both shared links and legacy full-result signatures. Refresh Favourites to renew an expired selection.
- The existing general enquiry writes the validated selection into `additional_requests`, including names and canonical IDs. Broker notifications use that saved summary. Attribution, explicit privacy consent, idempotency, rate limits, confirmation after persistence and delivery retry stay on the existing path. No new table or migration is required. Favourites email uses the guest-only shortlist workflow.
- Use `npm run build`, `npm run typecheck`, `npm run lint`, `npm run test:enquiry` and `npm run test:browser -- tests/migration/bvi-charter-advisor.spec.ts`. The enquiry harness uses disposable local PostgreSQL, PostgREST and intercepted mail. The branch-only example test runs a server without a catalogue or intake database. No test needs a live write. See [screenshots](../../qa-evidence/bvi-charter-advisor) for local visual review.

## Live inventory check on 20 December 2026

A local production build in Preview mode used read-only access to CYA. The test permitted catalogue, yacht and calendar reads, blocked unrelated outbound services and disabled enquiry intake. The hosted Preview still shows examples. No live Supabase availability overrides, real email delivery, CRM actions or hold requests were tested.

Eight searches returned three recommendations each across 14 distinct yachts. All 24 matched published CYA names, capacities, cabins and cruising areas. Twenty-three had a matching USD price for the party. One had only a published starting price. All searches identified their coverage as partial. These are individual observations from a single instance. Times include waiting for the existing CYA limits.

| Crewed trip | Elapsed | New CYA calls | Result checked |
| --- | ---: | ---: | --- |
| BVI, six guests, cold start | 2.74 s | 21 | 398 search records, 14 detail reads and three matches |
| BVI, six guests, USD 30,000 | 0.02 s | 0 | AQUATIC ODYSSEY, AQUANIMITY and LYRA at USD 17,000, 26,000 and 27,000 per week |
| BVI, six guests, 6–13 March 2027 | 0.32 s | 3 | All three proposed yachts had calendars with no conflicting CYA entries for the dates checked. MCC must confirm availability. |
| BVI, eight guests including two children, four cabins, USD 40,000 | 0.45 s | 3 | Three group rates from USD 27,400 to 35,000. A broker still needs to verify child restrictions. |
| BVI, nine guests, five cabins, immediately afterwards | 9.03 s | 5 | Queued reads reached the deadline. Three verified results remained, with a partial search notice. |
| Bahamas, six guests | 2.06 s | 18 | Three matches with published group rates |
| Bahamas, six guests, USD 30,000 | 0.02 s | 0 | Two group rates of USD 26,500 and one USD starting price with a group quote required |
| USVI, six guests | 1.75 s | 8 | AQUANIMITY, ATLAS and OMAKASE |

Before tuning, the first BVI search made 27 calls and the subsequent date check took 44.16 s. Repeating both checks with the full homepage footer took 3.11 s and 0.30 s respectively. The Advisor now samples up to 14 details, checks proposed calendars first and checks each replacement after a conflict. When CYA is slow, a nine-second deadline cancels the Advisor’s outstanding CYA reads. A failed search without verified results offers a retry and expert help. The existing request limits and yacht-page capacity remain intact.

At 320, 390, 768 and 1440 px, touch checks covered three hearts, a two-yacht comparison, the selected names in a fresh browser, enquiry preparation, reload and offline help. A 390 px live ATLAS visit retained the guest count and heart on return. CYA image URLs were present. The remote image host was outside the test browser’s allowed network, so review photo rendering on a connected device. The landing page uses the shared homepage footer with all 30 links and 12 images.

## Limited rollout checklist

- [ ] Before wider promotion, complete the operator and visual review. Confirm the quoting basis, age restrictions, holds and broker response coverage. Review a real phone on a normal network, including social in-app browsing, photo loading and sharing.
- [x] Recheck the production commit and the approved PR head. Use the ordinary production build with live CYA access after approval. Never promote the sample Preview. The existing LOOMA prebuild must authenticate and verify a published, non-withdrawn snapshot under 24 hours old. Stop if it fails and leave caching settings unchanged.
- [x] Confirm the live route has no example notice, the canonical points to the www Advisor URL and the shared page stays noindex. Check the homepage, catalogue, one yacht detail, a dated search, two Favourites and the broker contact path. Chat was off during the initial release.
- [ ] Confirm attribution and consent before inviting visitors.
- [ ] With separate authorization for a controlled test enquiry, reconcile one saved reference, the broker’s selected names and guest communication. Verify recovery using isolated fixtures. Never request a live hold for a test.
- [ ] Start with a small, staffed group using the tagged URL above. Limit distribution until enquiries reconcile. Watch CYA throttling, search failures, time to results, saved selections and broker follow-up. This release includes shared site changes, so limiting invitations alone does not restrict access to the page.
- [ ] Pause distribution for repeated timeouts, incorrect prices or dates, missing enquiries, privacy issues or regressions on existing routes. Retain enquiry references for recovery. Use the release rollback process below if needed.

### Configuration inventory

| Purpose | Variable names | Review status |
| --- | --- | --- |
| Signed selections | `MCC_CONCIERGE_SIGNING_KEY` | New sensitive setting restricted to the feature branch Preview. The existing production signing fallback is unchanged. Review a dedicated production key separately since rotation invalidates outstanding links and signed mail selections. |
| Catalogue | `CYA_API_BASE`, `CYA_API_KEY` | Existing production settings only. Never copy these into Preview. |
| Optional interpretation | `MCC_CONCIERGE_OPENAI_API_KEY`, `MCC_CONCIERGE_OPENAI_MODEL` | Local parser remains available without a model. |
| Isolated review intake | `PREVIEW_ENQUIRY_SUPABASE_URL`, `PREVIEW_ENQUIRY_SUPABASE_SERVICE_ROLE_KEY` | Absent on this branch. Only an approved, separate fixture project may be connected. Delivery stays suppressed. |
| Existing live services | `SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `HOLD_REQUESTS_ENABLED`, `CHARTER_ENQUIRY_INTAKE_PAUSED` | Existing safeguards retained. No changes for this review. |

## Advisor expert contact redesign (review branch)

The expert drawer initially shows the broker introduction, **Start a live chat** and **Request a charter proposal**. Opening the proposal retains the existing form and its prefill; **Back to contact options** hides the form without discarding its draft. Opening the proposal disposes of the embedded chat. Selected Favourites retain their existing explicit signed-selection enquiry path. The preview disables live chat, as before, but displays its intended layout. Andrea Gonzalez is introduced as CYBA Charter broker, Co Founder MCC. Her supplied portrait awaits explicit permission to upload to the repository; initials remain temporarily and no external portrait is loaded. Availability cannot be inferred from widget status. Only the www Advisor may load the widget after the affirmative chat action; the disclosure and privacy link are visible before that action. No visitor data is passed to HubSpot by the host.

GTM data layer events `mcc_advisor_chat_clicked`, `mcc_advisor_chat_opened` (embedded SDK ready), `mcc_advisor_chat_started` (optional SDK conversationStarted callback, no payload) and `mcc_advisor_enquiry_started` (explicit proposal open) use the existing tracking path and tag consent rules. Existing `mcc_advisor_human_requested` records expert drawer entry and `mcc_enquiry_submitted` records a saved enquiry. A reused external widget is counted as a click, not a confirmed open or conversation. No new GTM tags or lead definitions are published. Fixture screenshots and test results must be reviewed for the exact PR head before release; do not send test enquiries to live intake.

## Advisor Live Chat

MCC reported publishing its existing **Live Chat** flow in My Caribbean Charters account 46237393. Its Inbox test succeeded in HubSpot. Assignment is restricted to available users, so the selected broker must be available during a two-way test. The portal can leave a thread unassigned when every assignee is away.

1. Start at the [live Advisor](https://www.mycaribbeancharters.com/bvi-charter-advisor) in a private browser. Repeat with Facebook query parameters. On **Talk to a Charter Expert**, the form, phone and email should work before enabling chat. The new code makes no HubSpot request until the visitor chooses **Start a live chat**. Test that declining by using the form instead leaves the widget unloaded.
2. The [Conversations SDK](https://developers.hubspot.com/docs/api-reference/conversations-chat-widget-sdk/guide) reuses an already loaded MCC widget. A conflicting or unknown portal fails closed. Otherwise a same-origin iframe at the Advisor path with only `?mcc_chat=1` loads the public MCC script after consent. Only iframe requests with that flag use the empty chat document. Direct visits stay on the Advisor. The document omits the site layout, tags, form, original URL parameters and trip data. Closing the embedded chat removes the frame. Cookies and messages already saved by HubSpot may remain.
3. Confirm the existing targeting matches the www Advisor path with a query string. Do not broaden it to other paths or Preview hosts. Verify one widget, MCC branding and the intended Inbox. Complete a controlled two-way check with a broker before claiming delivery. Verify that closing the chat returns to the form, blocking the script offers retry and a slow chat falls back after ten seconds. Check other pages and the private shortlist for absence of chat.
4. Fixture tests in `tests/migration/advisor-chat.spec.ts` intercept the script and simulate the www origin using the local build. They verify the website only. The HubSpot connector needs `conversations.read` for Inbox metadata. Live verification can also be performed by the portal owner. A widget open event alone cannot establish agent availability or message delivery.
5. To pause chat, switch off the single existing flow in HubSpot and verify the form fallback. A reviewed revert of the chat change removes the optional connection without removing the Advisor or Favourites.

### Separate CRM handover for future review

The website integration does not create contacts, upload transcripts or sync the saved shortlist. Any future transfer needs a separate decision and consent.

1. For authenticated, consented visitors only, confirm [Visitor Identification](https://developers.hubspot.com/docs/api-reference/conversations-visitor-identification-v3/guide), the required Professional or Enterprise entitlement and `conversations.visitor_identification.tokens.create`. The SDK contract uses a server request to `POST /visitor-identification/v3/tokens/create` with verified email and optional name, then the supported identification settings before widget load. An anonymous visitor typing an email does not prove identity. Never send a private token to a browser.
2. Approve a server-side integration identity separately. Check contact read/write and note creation/association permissions, retention and lawful basis. After an accepted enquiry and explicit transfer consent, retrieve its saved, validated record by internal reference. Deduplicate by reference. Resolve the verified contact and associate a note containing only authorized details. Restrict links back to the enquiry to authenticated staff. Keep CRM failures out of the customer receipt and retry under an idempotent reference. Never post the conversation or use a public share token as proof of identity.
3. Inspect the existing property definitions again before mapping. `charter_destination`, `charter_type`, `approximate_charter_budget` and `inquiry_type` are enumerations. Use their actual option values, withhold ambiguous conversions and avoid overwriting established contact data. `preferred_start_date` requires a specific date. `yacht_of_interest` and `charter_notes` are strings. A linked note can preserve multiple verified IDs and names, the date window, flexibility, guest count, preference labels, a concise factual fit summary, landing path and approved campaign codes. Keep the original MCC enquiry authoritative. Do not assume an arbitrary AI transcript can be pushed into the Inbox.

## Measurement and further work

The existing 30-minute journey captures validated `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` and `utm_term`. Use consistent public campaign codes. Never put contact details into URLs. The MCC data layer limits fields and deduplicates by event and action. Existing Meta consent and server/browser event IDs remain in force. No tag or campaign was published.

| Stage | Events for review |
| --- | --- |
| Visit, opening and results | `mcc_advisor_landing_viewed`, `mcc_concierge_opened`, existing `concierge_first_matches` and `mcc_concierge_matches_viewed` |
| Exploration | `mcc_advisor_detail_opened`, `mcc_advisor_favourite_added`, `mcc_advisor_favourite_removed`, `mcc_advisor_favourites_viewed`, `mcc_advisor_comparison_viewed` |
| Distribution | `mcc_advisor_shortlist_shared`, `mcc_advisor_email_started`, `mcc_concierge_shortlist_submitted` |
| Contact and requests | `mcc_advisor_human_requested`, `mcc_advisor_enquiry_started`, `mcc_enquiry_submitted`, `mcc_concierge_availability_submitted`, `mcc_concierge_hold_submitted` |

- After separate approval, map existing events in GTM and HubSpot and verify consent, no duplicate leads, attribution retention and reconciliation against unique saved enquiries. Count the first match once per journey. Keep chat clicks separate from verified replies.
- Assign an Inbox and sales owner, define response targets, record qualification and quote outcomes, and retry failed deliveries. Have a broker verify dates and operator terms before confirming any hold. Track requested, accepted, declined, expired or released and booked as distinct outcomes. Only an authorized operator can supply expiry and confirmation.
- Report weekly by community, campaign and device. Compare landing visits, first results, saved yachts, enquiries, broker-qualified leads and verified bookings. Use observed drop-off to prioritize copy and mobile experiments. A submitted enquiry or hold is never a booking.

## Baseline, impact and rollback

Before the 20 December 2026 release, the production www alias and `origin/collaborate` both pointed to `97ec47a6ad2ab9c9b5e8f1281ed87a13f7d58d86`. The proposed path returned 404 with the generic site title, no route canonical and no existing inbound link found in the repository. No alias, migration or redirect is needed. The homepage, BVI destination and Bahamas destination each returned 200 with their own www canonical. Their headings were “Your Caribbean Yacht Charter Starts Here”, “British Virgin Islands” and “Bahamas Yacht Charter”. Their destination metadata and social images are unchanged. The new page uses MCC’s exact 1920 × 1438 Lagoon 51 asset at `public/images/cabin-charter/lagoon-51-hero.webp`, a single slashless canonical, and route-specific social metadata. The read-only page is always noindex. Non-production landing pages are noindex. Sitemap, robots, redirects and global styling are untouched.

Shared effects include hearts on the live catalogue card implementation, managed pages, related yachts and yacht details, plus the existing concierge entry points and optional enquiry context. The unused sample `YachtCard.tsx` does not carry trusted CYA IDs. The existing recommendation endpoint accepts two optional filters. Opening Favourites adds bounded detail reads. The CYA client accepts an optional cancellation signal for Advisor reads. Existing catalogue cache lifetimes, shared quota, availability service, LOOMA prebuild and production caching rules remain unchanged. The shared footer is reused without changing the homepage. See the limited rollout checklist above.

No schema rollback is needed. To roll back the Advisor, use a reviewed revert on the release branch and retain existing enquiry records. Browser IDs are inert without these controls. Previously shared URLs will stop resolving if their route or signing key is removed.
