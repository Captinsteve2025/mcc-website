# MCC Website — Product Improvement Register

Statuses: Shipped · Verified in production · Failed commercial acceptance · In progress · Planned

---

## Milestones

### Homepage photo delivery (In preview · awaiting review)

29 December 2026. The four Best for your group cards now offer responsive AVIF crops of the same MCC photos. The mobile hero keeps the full video poster frame. Original files remain available as fallbacks. Run `node scripts/homepage-photos.mjs` to recreate these assets from the local WebPs. Special offers and featured fleet photos have explicit 4:3 frame dimensions and continue to load directly from CYA.

At 412 CSS pixels and 1.75 device scale, local Chromium selected four 720 px cards and the 854 × 480 poster. The five response bodies totalled 93,365 bytes (91.2 KiB). The 29 December PageSpeed report listed about 179 KiB for those images. Production measurements require a fresh audit after release. Local checks covered the original fallbacks and the card crops at 320, 390, 412, 768 and 1440 px. Commercial review and production verification remain open.

The [PR #118 preview](https://github.com/Captinsteve2025/mcc-website/pull/118) includes the responsive photos. The 390 px WebKit test for Special Offers now waits for each lazy image to finish loading with positive intrinsic dimensions before decoding it and checking the displayed 4:3 frame. This test change leaves the website code unchanged.

### Mobile Advisor layout and initial page load (Implemented locally · awaiting preview)

29 December 2026. The BVI Advisor reserves space for the three price examples while the search runs. The site serves Inter and Playfair Display from the Next.js build and gives the decorative homepage background lower priority. Yacht detail requests start the published crew lookup alongside the brochure. A correctly formatted ID can trigger this read even if the brochure later returns 404. The calendar still waits for a valid detail record. The CYA limits, cache policy, consent and enquiry flow are unchanged.

In a local Chromium test that scrolled to the guest selector before prices arrived, layout shift at 390 px fell from 0.597 to 0.004. The grid grew by 8 px instead of 2,131 px. Tests also covered 320, 768 and 1440 px. With simulated 300 ms brochure and 250 ms crew responses, median time to first byte across seven uncached yachts fell from 576 to 324 ms. Run `node tests/yacht-traffic.mjs overlap` after the build to check concurrency. The burst, retry and incident replay checks retained every expected live calendar.

The production build, type check, lint and 54 targeted desktop and mobile browser tests passed locally. Preview, commercial review and production verification remain open. Compare the same routes and devices after release, including paid visits. Capture a slow desktop navigation with redirect, DNS, connection, TLS and response timings before attributing the full browser delay to server work.

### Yacht traffic and live calendars (Implemented · awaiting preview and production verification)

On 25 December 2026, a two-minute burst on #113 caused eleven yacht page errors and seven missing live calendars. Similar Yachts now reuses fresh, verified brochures, fills missing positions in small batches and yields when detail or calendar demand rises. Optional catalogue and brochure reads share six calls per rolling minute per instance within the existing limit of 40. A cold page may show fewer alternatives. Publication, age restrictions, region, capacity, current rates and terms still govern eligibility. A stalled primary detail read gets one retry within the original seven-second deadline.

After a production build, run `node tests/yacht-traffic.mjs` with `replay`, `burst`, `sustained` or `retry`. The local simulator has no live CYA credentials. The incident replay uses 45 requests in twelve ten-second groups. The original build lost four pages and seven more calendars. The revised build returned all 41 active pages with booked dates and all four expected withdrawn responses. The 240-request burst across 18 yachts returned all 240 live calendars. Eight simultaneous readers recovered from a stalled brochure and a dropped booking connection. Commercial approval and production checks remain open. Keep the existing BVI 20 pilot unchanged.

### CYA calendar reliability and yacht indexing (In progress)

25 December 2026. Calendar reads share successful results and keep independent cancellation deadlines. Catalogue work yields to guest calendars and primary details within the existing 40 requests per minute per instance. A dated Advisor search keeps the nine-second inventory budget and allows up to 14 seconds overall. A generic detail outage returns HTTP 500 with a retry and proposal link. Valid managed and offer fallbacks remain available.

CYA still advertised 25 yachts whose matching details marked them hidden. The sitemap starts with those confirmed withdrawals, learns new ones from detail reads and checks up to two withdrawn listings per rebuild for explicit republication. The local production build read the live catalogue and returned 1,916 unique yacht URLs. None of the 34 paths in the 404 audit appeared. A six-guest BVI search for 5–12 June 2027 completed all 12 CYA calendar reads and returned three matches plus five alternatives. Local checks excluded private MCC records and did not confirm availability.

All 20 pilot calendars returned valid live responses on a separate read-only check. ENDLESS HORIZON and MISCHIEVOUS also returned matching published details. These checks did not write to the production cache. Interrupted crew checks now return only verified offers without storing a partial list as complete.

Production verification and commercial approval remain pending. After release, check the served XML, calendar failures and one complete rotation of the 20-yacht pilot before expanding it.

### Charter Advisor ranking (In progress)

The Advisor samples up to five managed yachts among 14 detail reads when at least nine independent boats qualify. Spare slots remain available to either group. Within comparable price bands, the score awards up to 40 points for preferences, 30 for relative value, 12 for cabins, eight for listed amenities and 10 for full management or five for management lite. Existing eligibility and weekly budget checks still apply. A comparable independent option can replace one of three managed winners within a ten-point gap.

An undated eight-guest BVI search returned nine managed boats in the first 12 on production. Replaying 22 unique results from Advisor and concierge searches locally yielded nine under the old logic and five under the new logic. This replay used returned party rates as indicative prices and already screened candidates. Production verification is pending.

### BVI Charter Advisor and Favourites (Shipped · Verified in production)

On 28 December 2026 [#115](https://github.com/Captinsteve2025/mcc-website/pull/115) shipped in `134eebb`. Chromium checks on www at 320, 390, 768 and 1440 px showed AQUANIMITY and ATLAS without MCC Managed badges in both the BVI Advisor price examples and eight-guest results. The homepage kept four fleet badges and three badges in its separate eight-guest search. The test environment could not load the external CYA photo CDN, so these checks cover the badges and text only.

On 20 December 2026 [#92](https://github.com/Captinsteve2025/mcc-website/pull/92) released the [Advisor](https://www.mycaribbeancharters.com/bvi-charter-advisor) with live CYA inventory, the Lagoon 51 photograph and the complete homepage footer. The www domain served `33029ff`. The authenticated LOOMA check passed without changing caching settings.

Production checks at 320, 390, 768 and 1440 px covered the landing page and expert form. Desktop and phone checks covered live search, comparison and selected enquiry preparation. A fresh browser opened a shared two-yacht list. Six guests in the BVI with a USD 30,000 budget returned three partial matches for 6–13 March 2027. Brokers must confirm availability. The catalogue timed out once and returned ten listings on retry. Check external yacht photos on a connected phone and reconcile a separately authorized enquiry before wider promotion. No test email, hold or booking was sent.

### BVI Advisor live chat (Shipped · Inbox verification pending)

[PR #93](https://github.com/Captinsteve2025/mcc-website/pull/93) connected the existing HubSpot Live Chat after visitor consent on the www Advisor. MCC confirmed the branded widget loaded. Its nested frame initially used the browser default of 300 × 150 px, clipping the privacy notice. The sizing check now covers the nested widget at 320, 390, 768 and 1440 px. Verify the notice, a real Inbox message and the broker reply on a connected device using the [verification guide](docs/ops/bvi-charter-advisor.md#advisor-live-chat). The form, phone and email remain available. No new CRM sync or transfer of Advisor answers is enabled.

### Advisor expert contact choice (Shipped in #95 · slow connection fix in review)

The expert drawer uses the existing navy, orange and ivory styling, leads with a broker introduction and separates live chat from the unchanged proposal form. Draft fields remain mounted while switching contact options. Chat remains production-origin-only and consent-gated. The introduction names Andrea Gonzalez (CYBA Charter Broker | Co-Founder, MCC). Her approved portrait is served locally from the MCC website. Reliable individual availability is outstanding, so neutral wording is used. Chat click, embedded open, and optional conversation-start events are distinct from a saved enquiry. The approved #95 production layout passed desktop and mobile checks. Slow connections can exceed the original ten seconds. PR #96 added a restart after 15 seconds. A slow production connection reached the widget at 26 seconds. The follow-up allows 30 seconds without progress and 90 seconds overall. Two-way Inbox delivery remains unverified.

### CYA yacht detail cache (Preview only)

The preview can render previously verified yacht details and original photo URLs from an isolated Supabase database during a CYA timeout. Cached catalogue data excludes rates, bookings, and offers. Production approval and validation remain pending.

The LOOMA production candidate keeps live pricing and availability on their existing paths. It can use the isolated catalogue snapshot during a temporary error on the yacht detail request. The production switch defaults to off. A cold timeout still requires upstream recovery, so the release procedure requires verifying a fresh LOOMA record before activation.

### Homepage CDN pilot (Implemented for preview)

The public homepage document can be cached at Vercel's edge for 60 seconds. The rule excludes authorized requests, React Server Component requests and the legacy Sail & Stay redirect. The preview review compares fresh mobile visits with the uncached release and exercises the concierge and charter enquiry. Production approval follows the preview results.

### Footer, enquiry privacy and training links (Implemented for review)

The footer and shared charter enquiry link to the published Privacy Policy. The form link opens in a new tab to preserve the guest's draft. The footer displays the Maritime Training badge without a placeholder link and omits the unpublished Terms of Service route. Training pages now link to the live yacht catalogue, St Martin training and course dates, or the existing owner programme enquiry. The release pull request records browser and production verification.

### Related charter links (Implemented for review)

One list of canonical pages per topic generates reciprocal links across the BVI destination, family itinerary, cost and timing guides, and across the St. Martin destination, itinerary and bareboat guide. Add a page to its topic group once its canonical route is ready. The [link groups](src/lib/related-charter-pages.ts) include published pages only. Preview and production verification are tracked separately.

### Special Offers CMS (Staff workflow live, public release in review)

A Log in link in the homepage footer opens the shared sign-in entry for approved staff. The database migration, staff login, CYA picker and saved offers were verified in production. The public update for review shows approved offers on the selected homepage, Crewed Charters and yacht pages. Offer photos link to the matching yacht offer when that placement is enabled. The guest feed filters out expired offers and exposes only public fields. The [staff editor release notes](docs/ops/special-offers-admin.md) describe activation and verification. The public deployment and activation migration are pending.

### Meta advertising conversion tracking (Implemented for review)

The application owns MCC Pixel PageViews and deduplicated browser and Conversions API Leads for saved charter enquiries, concierge availability and courtesy holds. Meta requires separate advertising consent. GTM retains the existing Google tags and event triggers. The [Meta tracking audit and release checklist](docs/meta-conversion-tracking.md) records the activation settings and production acceptance steps.

On 28 December 2026 a first paid Meta visit moved the homepage and BVI Charter Advisor down 184 px on mobile. On the 360 × 700 homepage this produced 0.263 cumulative layout shift. The fix includes the consent panel in the initial HTML. An inline check reveals it before the main content only for eligible paid visits without a saved choice. No visitor's cookie is written into shared HTML. The existing consent checks still control the Pixel and Conversions API.

The HTTPS fixture tests delay Next.js scripts to check the initial layout, then check attribution, PageView count and withdrawal with the Meta SDK blocked. Meta measurement is disabled on Vercel Preview. Verify the production release separately.

### Google Ads and GA4 tracking (Implemented for review)

The shared Next.js layout installs Google Tag Manager. The general charter enquiry emits a lead event after the API confirms the save. The concierge records structured trip choices, displayed matches, yacht selection, and confirmed shortlist, availability and courtesy-hold requests. Tag Assistant verification and release approval are pending.

### BVI charter links in planning articles (Implemented for review)

BVI Hidden Gems links to Crewed Charters and points its destination button directly to the BVI guide. Secluded Anchorages links to the BVI-filtered charter fleet alongside its three existing yacht listings. The seven-day family itinerary links to the BVI Families shortlist from its planning advice. Preview and production verification are tracked separately.

### Crewed yacht links on three existing pages (Implemented for review)

The BVI anchorages article links to Aquanimity, ATLAS and Athena. The all-inclusive guide uses a fleet-focused search title and links to Athena and Adeona with the inclusions and terms published on their listings. The Antigua landing links to Adeona, whose published charter terms explicitly include delivery to Antigua. Dates, final terms and delivery fees are confirmed by enquiry. The three existing canonicals remain in use. Preview and commercial review are pending.

### Homepage charter fit guide (Implemented for review)

Four routes for families, first-time charterers, divers and celebration groups appear directly below the homepage hero. Each opens a BVI crewed yacht shortlist in the existing catalogue. Matches use published CYA detail records and link directly to the yacht. The primary button opens the existing AI Charter Concierge on the homepage and in the shortlist. Production acceptance follows preview review.

Each card uses the existing ivory and navy homepage styling and links across its entire surface, including its photo. The section reuses editorial photographs from the existing Crewed Charters, BVI Cabin Charter, BVI hidden gems and Ipanema 58 pages. The photos illustrate each charter style. Yacht-specific photos and match evidence appear in the catalogue.

### Homepage hero video (Approved for production)

The homepage uses the approved 13.6-second Caribbean charter cut. The silent 720p desktop MP4 (2.07 MB) opens with the yacht aerial. At widths below 768 px, the silent 480p mobile MP4 (0.97 MB) opens with the overhead shot. Each layout has a matching still while the video loads, when playback fails, or when reduced motion is preferred. The pause control remains available during playback. Cold-cache mobile testing confirmed delivery of only the 480p MP4 and a 61% reduction in video transfer size compared with the previous clip.

### St Martin featured yacht listings (Implemented)

The St Martin page features up to three Central Yacht Agent listings with published Caribbean Leewards coverage and catalogue photography. The yacht cards link to their catalogue details. The fleet buttons open the St Martin filter, which covers the broader Leewards region. The charter team confirms island itineraries and availability by date.

### St Martin anchorage photography (Implemented)

The destination page uses [Lauren Ostrout’s view of Marigot](https://unsplash.com/photos/QOvtWyzNFME), [Tomasz Tomal’s view of Great Bay in Philipsburg](https://unsplash.com/photos/948zYke541Q), [jaegeranna1’s Anguilla beach photo](https://pixabay.com/photos/anguilla-beach-white-sand-caribbean-3716733/), and [Bucaioni Francois’s view of Gustavia, St. Barthélemy](https://unsplash.com/photos/19uLIK_l59Y). The Pinel Island card uses the beach photo the site owner selected by [Loris Boulinguez](https://unsplash.com/photos/vr19mXfsP_s). The Tintamarre card labels its user-selected [Dominik Ruhl photo](https://www.pexels.com/photo/aerial-view-of-a-tropical-island-7425280/) as illustrative.

### Homepage image delivery (Implemented for review)

Header logo downloads use dimensions sized for the displayed mark. The Crewed Charters card lazy-loads a compressed rendition through Next Image using the existing photo and center crop.

### Homepage destination selector photos (Implemented)

The St Martin and Bahamas cards use the two user-selected Pexafy photos. The St Martin card uses [imarkberry’s Pixabay photo](https://pixabay.com/photos/ocean-islands-island-beach-sea-4860922/) and the Bahamas card uses [Dominik Ruhl’s Pexels photo](https://www.pexels.com/photo/aerial-view-of-a-tropical-island-7425276/). The cards retain their existing destinations.

### Privacy Policy, Contact Us and All-Inclusive Crewed Charters (Implemented)

The three pages use their existing WordPress paths and public canonicals. The Privacy Policy describes the Next.js site's analytics, browser storage and enquiry handling and awaits MCC review of its wording and retention practices. Contact Us uses the published MCC numbers, the configured bookings address and the existing proposal form. The all-inclusive guide retains the source inclusions, exclusions and destination coverage and links to the live crewed yacht selection. The contact and charter photos reuse MCC site assets. All three preview routes returned HTTP 200 with their public canonicals. Production acceptance is pending.

### Vercel Web Analytics (Implemented)

The root layout includes Vercel Web Analytics for page views across the Next.js site. Production verification includes checking that Vercel serves the analytics script and receives page views.

Enquiry forms and the charter concierge send custom events to Vercel Web Analytics. Form events record visibility, first interaction, submission attempts and outcomes. The concierge also records opens, search outcomes and yacht clicks. Accepted enquiries count once across email delivery retries. Event properties use fixed form types and outcomes, with no visitor-entered data. Review event counts in the project’s Analytics Events panel after release.

### Vercel Speed Insights (Implemented)

The root layout loads Vercel Speed Insights to collect real-user Web Vitals across the site. Preview deployment and production reporting are pending.

### M1 — CYA availability calendar (Shipped · Verified in production)
Public per-yacht availability from the CYA bookings feed: confirmed bookings → Booked, active holds → Hold (expired holds dropped), transit → Transit, other → Unavailable. Empty bookings are never shown as "available". Hydration fix: the calendar always renders three months, with the second and third hidden on mobile via CSS.

### M2 — Crew profiles (Shipped)
Admin-maintained MCC profiles merged with CYA-supplied crew; compact 4:3 cards, biography expand tracking (`yacht_crew_bio_expand`). Crew diagnostic in `/admin/api-test` distinguishes "CYA supplies no crew data" from "parser gap". Contact details redacted in diagnostics.

### M3 — Dining & menus (Shipped · Verified in production)
Dining & Cuisine section from CYA `menuDetails`/`menuGeneral`: categories, food photography, sample menus; mobile snap carousel. Field-mapping correction applied after production QA; menu diagnostic in `/admin/api-test`.

### M4 — Premium pricing & conversion design (Shipped)
"Plan Your Charter — Rates & Availability" panel after the gallery, overview and quick specifications: published seasonal rates (unpriced seasons shown as "Rates on request" — nothing invented), full terms expander, live availability calendar beside the rates. Persistent bottom bar appears after the hero and hides at the enquiry form. Page hierarchy: hero → gallery → overview and cruising area → quick specs → section nav → rates and accommodation beside availability and sticky enquiry → amenities → reviews → persistent bar → recommendations → footer.

### M5 — Similar-yacht recommendations, original implementation — **FAILED COMMERCIAL ACCEPTANCE**
The first recommendation engine shipped but its results for ENDLESS HORIZON (YCM FIFTY 165 ft motor $172,800; TRINAKRIA ~161 ft sail $86,400; NO BAD IDEAS 160 ft motor $225,000) were rejected on commercial review: a motor yacht and a 161 ft sail yacht are not credible alternatives to an 80 ft sailing catamaran at ~$87k–$92k/week. Root causes established on review:
1. Only the first 100 of ~1,920 catalogue records were considered (single search page).
2. No Stage-1 eligibility gates — pure weighted ranking let class-mismatched yachts rank; a type mismatch cost only 20% weight.
3. Unknown factors were excluded from the weighted average, inflating scores for sparse records.
4. Coarse type normalisation conflated sailing cats, power cats and motor yachts.
5. No length-unit conversion (metres and feet treated as interchangeable).
6. No pricing band or currency/basis comparability check.
7. Guest capacity used a soft tolerance instead of "never below the reference party".
8. Top 3 were always forced (only bar: score > 0), so unsuitable yachts filled the row.

### M6 — Correct similar-yacht recommendation engine (Shipped — pending commercial acceptance)
Two-stage replacement, separate milestone from M5:
- **Stage 1 — mandatory eligibility (hard gates):** same genuine yacht class (sailing cat / power cat / sailing monohull / motor / motorsailer; uncertain types excluded, never guessed); ≥1 verified overlapping charter region from seasonal CYA areas (never Mediterranean-for-Caribbean); pricing within ±25% of the reference's published range with comparable currency (no invented conversions or APA; no published rate → excluded from strict); length within ±25% after unit normalisation (m→ft ×3.28084, units never assumed); guest capacity ≥ reference party size; self and duplicate records excluded.
- **Stage 2 — ranking of eligible yachts only:** pricing 30% / region+season 25% / class+model 20% / guests+cabins 15% / length 10%; unknown factors score at a neutral floor (missing data never inflates); minimum similarity threshold; weights and tolerances centrally configurable in `RECOMMENDATION_CONFIG`.
- **Controlled fallback:** fewer than three strict matches is an honest outcome. A controlled expansion widens ONLY price and length tolerance; class, region and guest gates are never relaxed; broader alternatives are labelled distinctly on the page; a premium "ask MCC" CTA covers the empty case.
- **Full catalogue:** all pages walked through the shared cached client (no single-page subset, no extra uncached CYA load).
- **Cards:** customer-friendly class label (no invented classifications), length in feet, guests, cabins, verified weekly rate with currency, cruising region, Explore Yacht CTA.
- **Admin diagnostic:** `/api/recommendation-diagnostic?yacht_id=` (admin token, `/admin/api-test` card) reports reference profile, records considered, exclusions per rule, eligible count, ranked scores with reasons, and relaxed-threshold usage.
- **Acceptance plan:** ENDLESS HORIZON first (expected profile derived, not hardcoded: sailing cat, ~60–100 ft, ~$65,250–$115,000/wk, ≥8 guests, ≥4 cabins preferred, BVI/Bahamas overlap), then MISCHIEVOUS, OHANA, VIVA LA VIDA, plus edge cases (smaller sailing cat, power cat, motor yacht, missing pricing, missing regions, no-suitable-alternatives). Live runs happen in production after deploy; the engine is **not commercially approved until the owner reviews the results**.

---

### Charter Yacht Blog (Implemented)

The archive and paginated article list serve 118 published MCC posts from the December 6 WordPress export. Four entries link to existing dedicated routes. The others use the shared article template at their original slugs. The import copies featured and inline photography and carries over live metadata. The [blog migration notes](docs/migration/charter-blog.md) record the source, 14 unavailable inline images, route verification, and release dependencies. A Blog link in the desktop and mobile menus opens the archive. Preview and production acceptance are pending.

The seven-day Caribbean catamaran packing guide keeps its existing article URL and imagery. The refresh adds a checklist, explains typical crewed-yacht inclusions and links to Crewed Charters. Production release awaits review.

The [November BVI guide](https://www.mycaribbeancharters.com/november-in-the-bvi-golden-light-yacht) now leads with weather, typical sailing conditions and when to book. Its blog card and search metadata use the updated title. The autumn sailing article and the BVI charter planning section link to the guide. Release review is pending.

### Family yacht charter booking guide (Implemented)

The [family charter guide](https://www.mycaribbeancharters.com/family-friendly-luxury-how-to-plan-the-perfect-yacht-vacation-with-kids) compares four destinations, summarizes the existing seven-day BVI family itinerary, and gives parents questions to ask about yacht layouts, safety equipment and crew experience. It keeps the existing title and canonical and uses the existing proposal form. The original yacht examples remain available with the October 2025 article photography and brochures. Current terms and availability are confirmed by enquiry. Preview verification and commercial review are pending.

The [seven-day BVI family itinerary](https://www.mycaribbeancharters.com/the-best-caribbean-yacht-charter-itineraries-for-families) serves a resized WebP of its existing Norman Island Caves photograph directly. The itinerary browser checks continue to verify that the photograph decodes. Production verification is pending.

### About My Caribbean Charters (Implemented)

The [existing About URL](https://www.mycaribbeancharters.com/about-andrea-expert-caribbean-yacht-broker/) retains its public canonical, title and description. The page introduces owners Steve Varrow and Andrea González, explains the charter broker's role and fee arrangement, and links to the existing proposal, booking and reviews pages. It uses only the [joint owners photograph from the MCC media library](https://www.mycaribbeancharters.com/wp-content/uploads/2025/06/Image_20250428_135329_339-scaled-2.webp). Production verification and commercial approval are pending.

The About page now uses the same 60-second Vercel HTML cache policy as the homepage. App Router requests and other routes retain their existing rendering behavior. Production verification of the About page cache is pending.

### Development stabilization (In progress)

Node 22, the npm lockfile, and the validation workflow define the development baseline. Fixture-based Playwright coverage checks the catalogue-to-detail flow on desktop and mobile, including iPhone WebKit. Live-data verification and production acceptance are pending.

### Mobile text overflow (In progress)

Reproduced horizontal overflow on the live ENDLESS HORIZON, MISCHIEVOUS, and OHANA pages and on the training page at 320 px. The yacht brochure now has a bounded mobile column and permits long source text to wrap. The training link can wrap within its card. Production verification is pending.

### Similar yachts on catalogue detail pages (Implemented)

Each CYA yacht detail page ranks up to three alternatives. The matcher preserves the published yacht category, requires a shared cruising region and sufficient capacity, and compares like-currency weekly base rates. When CYA publishes differently named pricing arrangements on both listings, the match is excluded. The closest matches use a 25% price and length band. Clearly labeled broader alternatives may fill available places within a 40% band. An empty result hides the section. Production and commercial acceptance are pending.

### Yacht detail page review (Implemented)

The shorter yacht header puts photography higher on the page. The calendar fits the number of months to its panel, and specification labels have a dedicated column. Fuel consumption appears when its unit is legible. Brochure checks exclude expired recommendation rates and use published age restrictions when comparing guest capacity. CUAN LAW's classification follows the operator's trimaran specification. Production and commercial acceptance are pending.

### CYA guest-count rates, reviews and charter guidance (Deployed)

The yacht detail page shows published weekly prices by season and guest count, a separate APA percentage, and guest reviews from the CYA detail response. The calendar flags short gaps around recorded bookings using the season’s turnaround hours. The proposal form uses published guest capacity, and the charter notes disclose minimum stays, age conditions, and holiday terms for broker confirmation. Desktop and mobile Chromium fixture checks and local OHANA detail replay passed. Vercel reported a successful deployment for commit `f8cb821` on `collaborate`. Production browser verification and commercial acceptance are pending.

### Request a hold (Deployed)

The yacht detail page displays a hold request panel immediately below the yacht availability calendar. It mirrors a complete date selection and clears it when the visitor starts choosing a new range. Submission is disabled pending the email backend. The local Chromium fixture suite passed on desktop and at 320 px mobile width, including date carryover, guest-count rates, guest reviews, and the turnaround advisory. Vercel reported a successful deployment for commit `55f9d3b` on `collaborate`. Production browser verification is pending.

The follow-up layout and handoff fix aligns the proposal with the availability panel and replaces the inactive hold button with a link to the existing proposal form. The proposal receives the selected dates. The production build and desktop and 320 px mobile Chromium fixture checks passed for this follow-up. Vercel verified that commit `3660080` is serving the production hostname. Production browser verification is pending.

The full hold request panel now uses MCC orange with navy text. The production build and desktop and mobile Chromium hold-to-proposal checks passed locally. Vercel verified that commit `a0684e8` is serving the production hostname. Production browser verification is pending.

### Charter proposal journey and yacht page hierarchy (Deployed)

The availability panel leads to a charter proposal with the selected dates. The form puts dates, party size, and contact details first, with optional trip details grouped separately. The confirmation summarizes the request and explains the availability check and follow-up. The yacht page gives the main photograph priority, places a CYA guest quote near the proposal, and leads with verified crew roles and portraits. Detailed specifications and the original crew notes remain available in expandable sections. The build and 12 desktop and mobile Chromium fixture checks passed. A mocked submission check verified failure, retry, and confirmation at desktop and 320 px mobile widths. Vercel verified that commit `d21a959` is serving the production hostname. Production browser verification is pending.

Encore Sea Quest proposals still failed after the production build received public Supabase configuration. A local PostgreSQL replay reproduced the permission failure for the `cya_yacht_id` column. Migration `20261125200000` grants insert access for that column to the existing enquiry roles. Local inserts passed for both roles, and reads, updates, and deletes remained denied. The owner applied the grant and confirmed that the live form returned success.

The catalogue yacht template removes the standalone booking conditions card and its duplicate enquiry link. Availability confirmation remains alongside the calendar and in the proposal form. The build and 12 desktop and mobile Chromium fixture checks passed. Production verification is pending.

### Charter proposal email notifications (Implemented locally)

Catalogue and managed-yacht proposals use the same server endpoint. It saves the proposal first, then sends a bookings notification and a guest receipt through Resend. The database tracks each accepted email, and the guest can retry pending email with the existing proposal reference. The Next.js build, desktop and 320 px mobile Chromium flows with mocked Resend, PostgreSQL role checks, and the 12 browser fixture checks passed. The owner reported applying the production migration. Deployment and live delivery verification are pending.

### P0 unified charter enquiry intake (Implemented for review)

The homepage enquiry form previously displayed a thank-you and logged guest details without saving or sending the enquiry. The homepage and the first-party proposal page now use the same server-backed form. The API confirms durable receipt and returns a reference, keeps the yacht, BVI Cabin and Sail & Stay request contracts, and queues broker and guest notifications independently. Release preparation centralises broker and reply-to routing at the approved bookings inbox, adds captain-only charter and yacht prefill, and holds retired-address snapshots for staff review. A read-only production audit identified one potentially affected historical Cabin enquiry. Approved campaign attribution and once-per-enquiry conversions are recorded first-party. See the [review brief, recovery guide and release checklist](docs/unified-charter-enquiries.md). Independent technical and production acceptance remain pending.

PR #3 integrates the approved migration-framework baseline at `3a4320d`. The frozen intake and SQL remain under technical review. The Vercel website is the acceptance environment, and controlled database-backed checks follow the separately authorised migration and deployment. [Release handoff](docs/ops/charter-enquiry/README.md)

### Other enquiry actions (Audited)

The **Enquire Now** header link points to an absent target on the yacht catalogue, managed-yacht index, and training landing page. The training landing form and five NauticEd course forms have no submit handler. Day Skipper, Day Skipper St Martin, Offshore Passages, and Owner Program dialogs post to `/api/enquiry`, which returned 404 on production. Destination **Contact Our Experts** links route to the home page form. Footer email and telephone links have valid destinations. Repairs to these separate flows are pending.

### OHANA broker-reviewed hold pilot (Deployed)

The orange hold panel below the calendar carries the selected dates into a dedicated OHANA form. The request is saved for broker review before Resend attempts the broker notification and guest acknowledgment. Both use `bookings@mycaribbeancharters.com` as sender and reply address. The form preserves the calendar’s turnaround warning and gives the guest a reference. A broker checks availability and places any hold in CYA after review. Desktop and 320 px mobile Chromium checks against local PostgreSQL and mocked CYA and Resend verified date carryover, receipt, email failure and retry, and duplicate prevention. The owner applied the production Supabase migration in SQL Editor and confirmed the table, both functions, and row-level security. Recording migration version `20261125193000` in Supabase’s migration history is pending. Production browser verification and live mailbox delivery remain pending.

Vercel reported commit `6dd1a52` on `collaborate` ready and assigned to the production hostname on November 25, 2026. A read-only Vercel fetch returned HTTP 200 with the orange hold panel and calendar instructions in the live OHANA page. A browser connection error prevented live interaction tests from this workspace.

The calendar explains check-in, check-out, and month navigation. The orange block shows the first selected date, calls for a different checkout day, and reveals the form in place when both dates are selected. Its primary button reads **Request a hold**. Pricing and itinerary enquiries remain available through a text link to the proposal form. The calendar preserves the turnaround advisory. The build and desktop and 320 px mobile Chromium fixture checks passed. Vercel assigned commit `36c2b5b` on `collaborate` to the production hostname. A read-only fetch verified the revised calendar instructions, orange hold panel, and proposal link on the live OHANA page. The workspace browser could not connect for live interaction testing.

### Fleet-wide hold requests


Catalogue and managed-yacht detail pages offer broker-reviewed hold requests. The orange form carries dates from the calendar when records are available and provides check-in and check-out inputs otherwise. The server verifies the yacht, uses its published capacity when supplied, and includes its name and identifier in the request and emails. The migration preserves existing OHANA requests and keeps the original endpoint functional during rollout. Desktop and 320 px mobile fixture submissions passed for OHANA, another catalogue yacht, a catalogue yacht without calendar records, ATLAS, and Aquanimity. PostgreSQL checks verified the migration, duplicate handling, and service-role permissions. The owner reported applying the production migration. Deployment and verification are pending.

### How to book a yacht charter (Implemented)

The booking guide uses the existing public `/booking-process/` canonical, the unified yacht proposal flow and the charter catalogue. The page covers shortlist and quote review, optional operator holds, agreement-specific deposit terms, written confirmation and boarding preparations. The hero reuses existing MCC charter-card photography. Technical preview, visual and commercial acceptance are tracked separately.

### Branded guest receipts (Implemented locally)

Guest hold and proposal receipts use the MCC logo, navy header, and orange accent in a mobile-friendly layout with a plain-text version. The receipt summarises the yacht, dates, and guest count and keeps the same bookings reply address. The owner confirmed receipt of a live Shades of Grey hold email under the earlier template. The build and both mock delivery paths passed, including replay of a previously accepted plain-text receipt with the same Resend idempotency key. Local rendering passed with images blocked. Production deployment, domain tracking settings, authentication, and inbox placement for the new receipts remain unverified.

---

## Standing constraints
- Never fabricate CYA data; empty or unknown fields render as unknown, never as defaults.
- Deployment: user syncs to GitHub `mcc-website` `collaborate` branch → Vercel auto-deploy. Never deploy from the sandbox.
- Enquiry system, database config, SMTP, CYA booking integration, SEO migration and credentials are out of bounds.
- Managed-fleet preference (Aquanimity, Atlas) applies only after eligibility; commercial preference never overrides suitability.

### Yacht social previews

Each yacht listing publishes a title, description, canonical URL and 1200 × 630 JPEG for social sharing. Catalogue previews use the CYA listing and its main photo. Managed yachts use their published listing details and existing imagery. Production-build checks confirmed the Meta crawler receives listing metadata in the HTML head, with decoded social images at 1200 × 630. Production and Meta cache verification are pending.

Catalogue and managed yacht listing canonicals use `https://www.mycaribbeancharters.com` with each listing's existing path. The 27 unmatched legacy boat URLs are deferred.

### Yacht overview and cruising area

The catalogue page places the overview directly below the photos, with the published cruising area and preferred pickup underneath. When CYA supplies the description on the main photo, the overview uses that text and makes the full brochure copy available in an expandable section. Published BVI-only rules take precedence when applicable across the yacht’s seasons. The build and 14 desktop and mobile fixture checks passed. Replays of authenticated CYA records for C’est La Vie, OHANA and Endless Summer III also passed. Production verification is pending.

The description spans the full gallery width, with the cruising area and pickup in a compact row below. Rates and accommodation share the left column, while availability and the proposal form share the right. The columns flow independently to reduce gaps. Mobile keeps one column with rates and availability together. Crew, dining, amenities, and reviews follow with consistent spacing. The build and 16 desktop and mobile fixture checks passed. In a Chromium replay of C’est La Vie, the overview matched the gallery width and the gap after desktop rates dropped from 126 px to 24 px. Production verification is pending.

### Yacht photo gallery alignment

Desktop thumbnail rows fill the height of the hero image, with consistent gutters. A single photo in the last row spans both thumbnail columns. Mobile keeps the stacked hero and thumbnail grid. All 18 desktop and mobile fixture checks passed, including gallery opening and keyboard dismissal. A C’est La Vie feed replay confirmed equal desktop gutters and aligned edges across 768–1920 px, plus the stacked layout at 390 px. Production verification is pending.

The Phase 2 draft fixes a desktop wrap in the yacht identity text while retaining the existing high-gallery assertion. See the [baseline diagnosis and screenshot comparison](docs/migration/phase-2-preparation.md#ci-baseline). Approval and production release are pending.

### ATLAS managed yacht photography (Implemented)

The ATLAS page uses the main photograph and gallery supplied by Central Yacht Agent for the Aquila 54 listed in the MCC fleet register. The existing yacht photo viewer opens all 13 images currently supplied, including the hero. The page uses the verified CYA photo URLs if the feed request fails. The local Chromium fixture checks passed at 1440, 768, 390 and 320 px. Production release and verification are pending. [ATLAS managed yacht page](https://www.mycaribbeancharters.com/managed-yachts/atlas)

### Aquanimity managed yacht photography (Implemented)

The Aquanimity page uses the main photograph and all 20 gallery photos supplied by Central Yacht Agent for the Dufour 48 listed in the MCC fleet register. The existing photo viewer uses the current feed, with a snapshot of the verified URLs and captions if the feed request fails. The existing local Aquanimity photo backs up the hero if the CYA photo cannot load. Production release and verification are pending. [Aquanimity managed yacht page](https://www.mycaribbeancharters.com/managed-yachts/aquanimity)

### Yacht specifications default state

Detailed specifications are open when the catalogue yacht page loads. Visitors can collapse and reopen the section. The build and all 18 desktop and mobile Chromium fixture checks passed. Production verification is pending.

### Yacht Charter FAQ (Implemented)

The FAQ restores the public `/faq/` page and its canonical. Its keyboard-accessible questions cover charter formats, inclusions, advance provisioning allowance, gratuities, family travel, bareboat requirements and booking. It reuses the Crewed Charters hero photograph and the existing catalogue and proposal links. Vessel-specific timing, prices and commercial terms follow the written agreement. Protected preview and commercial review are pending.

### BVI cabin charter landing page (Implemented)

The British Virgin Islands destination page and Charter Styles menu link to the shared-cabin landing page. It describes scheduled departures and typical inclusions, features the Lagoon 620 and Ipanema 58, and uses the existing proposal form for availability requests. The page uses the mandatory MCC styling packet, including the approved palette, Playfair Display and Inter, and shared buttons and cards. Compared with the live homepage and the BVI and Bahamas destination pages. Local Chromium checks passed at 1440, 768, 390 and 320 px, including button states and mobile navigation. The production build, type check and lint passed. Vercel preview review and commercial acceptance are pending.

The cabin charter page includes a departure calendar, cabin pricing and a short enquiry with date and cabin carryover. MCC supplied the February 27–March 6, 2027 Ipanema 58 sailing and USD 7,400 double-cabin rate. Inventory is unconfirmed and MCC requested enquiries in the interim. Hold questions go to the broker through the existing proposal intake. A live inventory feed, confirmed courtesy holds and instant deposits are pending a verified source or booking provider.

The production build, TypeScript and lint passed for the enquiry update. Chromium checks at 1440, 768, 390 and 320 px covered departure selection, rates, itinerary, callback and enquiry retry with a mocked response.

The cabin charter page now opens with the Lagoon 51 hero and the updated welcome copy. A single section explains the cabin charter experience and inclusions, followed by yacht options and a panoramic image of The Baths. The calendar and enquiry close the page. The ferry inclusion applies to Scrub Island departures.

The charter overview uses a White Bay backdrop and dining imagery from MCC’s media library. The layers move with scroll and respect reduced-motion preferences. The Lagoon 620 card uses the matching Arcachon photograph by Nicolas Claris. Yacht and trip-length preferences are selected before dates and carry through to flexible or date-specific enquiries. Published rates and availability records are preserved. The build, TypeScript and lint passed. Chromium verified the layout, backdrop movement and enquiry preferences at desktop and mobile sizes.

The inclusions panel uses MCC’s supplied eggs Benedict and salmon platter photos. Both are served as responsive WebP images. Local Chromium verified image loading and layout at 1440, 768, 390 and 320 px. The production build, TypeScript and lint checks passed.

The hero leads with What’s Included, the inclusions copy follows the latest MCC wording, and both yacht cards use MCC’s supplied covers. Future dates on either yacht are open to requests by default. Requested holds route through the existing proposal intake to the cabin booking inbox and await broker confirmation. The staff calendar editor can override date status and a trip-specific double-cabin rate once its Supabase migration and staff access are configured.

Local Chromium verified both yacht images, the hero anchors, calendar states, rate overrides and the enquiry at 1440, 768, 390 and 320 px. With mocked services, the staff token gate and date edits passed, and a saved hold retried a failed broker email without resending the guest receipt. Live staff storage and email delivery remain unverified.

### Ipanema 58 cabin charter detail page (Implemented)

The cabin charter yacht card opens the migrated Ipanema detail page. It uses the MCC typography, palette, and shared controls. The page includes a looping, silent Tortola harbour video with a pause control and a static reduced-motion view, eight supplied gallery photos, an asymmetrical strip of three BVI photos, two arrival routes, and a connected itinerary preview with a hiking photo. Rates and enquiries link to the existing cabin charter flow. Arrival guidance links to the Scrub Island operator and the BVI Tourist Board and identifies the separate Soper’s Hole boarding point.

Background footage is a cropped, shortened version of [Tortola, Virgin Islands, Caribbean by LAWJR](https://pixabay.com/videos/tortola-virgin-islands-caribbean-171678/) under the [Pixabay Content License](https://pixabay.com/service/license-summary/).

The production build, TypeScript, and lint checks passed. Local Chromium verified the route, eight gallery slides, both arrival panels, the connected steps, booking link, video playback controls, and reduced-motion fallback at 1440, 768, 390, and 320 px. Review on the protected Vercel preview is pending.

The Ipanema introduction is split into two paragraphs. The destination strip shows MCC’s original photo with the requested Sandy Cay caption. The wider closing photo uses the original source resolution. The Cockpit slide uses MCC’s replacement image. The Yacht Walkthrough is a separate gallery slide beside the Cockpit photo and loads the video on request from 0:28. The itinerary card includes MCC’s supplied BVI map.

Chromium verified the image crops, map link, and walkthrough controls at 1440, 768, 390, and 320 px. YouTube reports that the supplied walkthrough is playable in an embed. The production build, TypeScript, and lint checks passed.

Local Chromium verified that the Yacht Walkthrough participates in gallery navigation, loads on Play at 0:28, and unloads when guests choose another slide. The gallery passed desktop, tablet, and mobile layout checks.

### Lagoon 620 cabin charter detail page (Implemented)

The Lagoon 620 card opens its migrated detail page. Both yacht detail routes share the same layout, Tortola background video, arrival controls, and destination imagery. The Lagoon gallery uses five supplied photos and the Lagoon walkthrough. The Lagoon page describes Scrub Island Marina boarding and disembarkation, lists the existing seasonal rates as a guide, and itemizes what the package excludes. Booking and enquiry links preselect Lagoon 620 without adding dates or rates to the availability calendar.

The production build, TypeScript, and lint checks passed. Local Chromium verified both yacht entry points, their assigned photos and video embeds, Lagoon exclusions, and boat preselection at 1440, 768, 390, and 320 px.

The Lagoon gallery includes a fully visible six-cabin deck-plan slide with a full-size link. The sailing shot and walkthrough poster use a larger copy of the same Nicolas Claris photo. The deck plan matches MCC’s supplied reference. [Lagoon dealer photo source](https://www.lagoon-catamaran.de/en/lagoon-models/lagoon-620-catamaran/) · [Deck plan source](https://www.scan2sail.com/images/yacht/lagoon-620/10229029-dream-guadeloupe-ii/10229029-layout.jpg)

The production build, TypeScript and lint checks passed. Local Chromium verified the deck-plan slide and gallery navigation at 1440, 768, 390 and 320 px.

### BVI Sail + Stay page (Implemented)

The migrated `/sail-stay-bvi` page condenses the existing yacht and villa package into an overview, interactive sailing highlights, a private villa chapter, and an eight-day sample itinerary. It retains MCC’s featured yachts and villas, planning guides, package seasonality, SEO metadata, and the existing Sail & Stay proposal form link. The opening uses the requested photograph of The Indians from MCC’s media library. The page uses the supplied sailing photos and existing property photography.

The Sail + Stay revision places the eight-day itinerary under the overview, gives each day its own photo, adds a water backdrop for the three feature cards, and presents flexible splits in a single information box. The season and budget guides use their existing canonical paths and expandable sections. The new two-step enquiry collects trip preferences and reply method through the existing proposal endpoint. WhatsApp is recorded as a reply preference for the charter team.

The two Sail + Stay information sections now use navy cards over the same clear-water backdrop. The background sticks briefly as guests scroll and remains static with reduced motion. Both planning guides display their text in visible cards with pill-shaped headings. The enquiry section displays the bookings email from the existing proposal routing.

The eight-day itinerary now uses the six photos MCC supplied in `destinations.zip` for Norman Island, Anegada, White Bay, Cane Garden Bay, Smuggler’s Cove and the Soper’s Hole departure. North Sound and the villa check-in use their existing photos.

### Sail + Stay property quick view (Implemented)

All three featured yachts and three featured properties have a quick view with existing listing photography, specifications, a short overview, and notes on how the property might fit a three- or four-night split. The full listing opens in a new tab. The availability link carries the guest’s property interest to the existing enquiry form. The drawer works as a bottom sheet on mobile and returns focus to the triggering card on ordinary dismissal.

### Sail + Stay full listing pages (Implemented)

The six featured cards open redesigned full listings with MCC typography, compact editorial galleries and a photo lightbox. The yacht pages show White Bay imagery. The villa pages use a Frenchman’s Cay overview. Each listing presents the published rate with short-stay context, property details, crew where applicable, and links back to Sail + Stay. Songbird and AD ASTRA 5.4 retain the published five-night minimum. Availability links use the existing property-specific prefill.

The embedded drone-video button was removed from the full listing pages. AD ASTRA 5.4 displays the corrected portraits for Captain Julle Gylling and Chef Anna Komninou. Both Aquanimity listings show Captain Alfie Whelan and Chef Chanel Botha from the supplied brochure.

### British Virgin Islands yacht charter destination (Implemented)

The BVI destination refresh builds on the existing live-catalogue handoff and adds direct links to the yacht proposal form with British Virgin Islands selected. It removes unsupported seasonal savings claims and keeps the catalogue as the source for current listings. Boarding guidance, anchorages, a seven-day sample and links to the family itinerary, planning guides and cabin charter page support trip planning. It reuses existing MCC photography and identifies the established public BVI guide as canonical. Vercel Preview verification and commercial review are tracked separately from implementation.

### BVI history article (Implemented)

The original history route now has a Norman Island cave hero with scroll reveal and reduced-motion support, sticky era navigation, an early history split, a piracy callout, an emancipation timeline, and a modern culture grid. The closing charter banner links to the destination, fleet and contact page. The original canonical URL, article title and social image are retained.

The follow-up expands the article to cover post-emancipation livelihoods and the road to self-government, and adds seven enlargeable images throughout the eras. The faded 1962 nautical chart runs behind the article below the cave hero and is more prominent behind the closing banner. The piracy section retains its water backdrop. The chart can also be opened at full resolution in the early history section. The sticky era pills use the MCC orange palette with a darker active state.

### BVI hidden gems lookbook (Implemented)

The original article route has a sticky Bubbly Pool photo reveal, five jump links and alternating destination cards with three highlights for each stop. The layout uses the MCC typography and colors, gives Norman Island two additional photos in a disclosure and closes with existing charter links. The original canonical URL, article title and social image are retained. The supplied drone file exceeds the attachment transfer limit.

### Catalogue yacht accommodation descriptions (Deployed)

The shared catalogue template shows the published CYA accommodation description once in a card that spans the Accommodation section. The stabilizers fields are hidden on all catalogue listings. The build and 18 desktop and mobile Chromium fixture checks passed. A check against ESCAPADE’s CYA record confirmed that the complete description is retained. Vercel assigned commit `d252bcb` to the production hostname on November 26, 2026. The live ESCAPADE HTML returned HTTP 200 and contained the full description once in Accommodation, with no stabilizers field. Production browser verification is pending.

### Yacht calendar with zero booking records

When CYA responds successfully without booking records, the yacht page offers a calendar for selecting dates. Every date requires confirmation by MCC. A failed request with no calendar records still shows the direct enquiry fallback. ESCAPADE’s CYA response contained zero records, while OHANA returned records through the same connection. The production build and 20 desktop and mobile Chromium fixture checks passed. Separate 1280 px and 320 px Chromium checks confirmed that choosing dates opens the hold form. Production verification is pending.

### Caribbean Yacht Charters hub (Implemented)

The [Caribbean Yacht Charters hub](src/app/caribbean-yacht-charters/page.tsx) preserves the public source path and compares private crewed, captain-only, bareboat and cabin charters. It links to existing island guides, BVI Sail & Stay, the managed fleet, catalogue and proposal form. Existing MCC photos are reused. Preview, production verification and commercial approval are pending.

### Charter-style landing pages (Implemented)

The homepage cards and Charter Styles navigation link to guides for Luxury Yachts, Crewed Charters, Sail & Stay Experiences and Bareboat Charters. The guides reuse existing MCC homepage photography, link to destination and planning pages, and use the existing yacht proposal route with direct bookings contact options. The BVI Cabin and BVI Sail & Stay package routes remain available. Responsive route and enquiry-link checks are in `tests/migration/charter-styles.spec.ts`. Commercial and visual acceptance are tracked separately from technical deployment verification.

### Captain-only BVI yacht charter landing (Implemented)

The existing captain-only path now has a dedicated proposal-led page covering meals, provisioning, typical extra expenses and related charter styles. The BVI-filtered catalogue and proposal links use the existing website flows. Sea Monkeys is the example confirmed by the MCC fleet register, and the page reuses the existing BVI Baths hero. Preview verification and commercial approval remain pending.

### Luxury yacht samples and catalogue search (Implemented)

The Luxury Yachts guide shows up to three Caribbean or Bahamas listings longer than 100 feet, with length checked in the unit supplied by Central Yacht Agent. Each uses its catalogue photo and links to its yacht details. Yacht Search opens the existing catalogue below the samples and stays accessible when samples are unavailable. The desktop, tablet and mobile charter-style suite covers the sample list, length boundaries and search link. Preview and commercial verification are tracked separately.

### British Virgin Islands destination fleet links (Implemented)

The BVI destination page removes the three static yacht cards and fixed fleet count. Both fleet buttons open the existing catalogue with the British Virgin Islands filter selected. Featured inventory requires verified BVI listings and matching photography. Preview and production verification are pending.

### BVI destination featured yachts (Implemented)

The BVI destination page replaces sample boats with up to three live Central Yacht Agent listings whose published cruising areas cover the BVI. The cards use catalogue photography and yacht detail links. The featured, hero and closing fleet buttons open the existing catalogue with the British Virgin Islands filter selected. The featured section distinguishes listings from confirmed availability and keeps its catalogue link available if the feed is empty or unavailable. Preview verification and production acceptance are tracked separately.

The Featured BVI Charter Catamarans row adds up to three live sailing or power catamarans with verified BVI cruising areas, catalogue photos and yacht detail links. Yachts featured in the general row are skipped in the catamaran row. Preview verification and production acceptance are pending.

### Crewed catamaran samples and catalogue search (Implemented)

The Crewed Charters guide uses the existing Luxury Yachts card layout to show up to six Caribbean or Bahamas catamarans longer than 50 feet with a captain and chef listed by Central Yacht Agent. Each card opens the existing yacht detail page. Yacht Search appears beneath the cards and stays available when the catalogue is unavailable. The charter-style suite covers the six-card limit, the exact cutoff in feet and metres, crew and vessel eligibility, and the search handoff. Preview and commercial verification are tracked separately.

### Caribbean and Bahamas crewed yacht special offers (Implemented for review)

The Crewed Charters guide lists all eligible crewed yachts with a Central Yacht Agent offer during the next 12 months and at least one published Caribbean or Bahamas cruising area. The site accepts records with a valid start and a blank end date while CYA carries them. Each yacht appears once with a Special Offer tag and links to its yacht and enquiry pages. Preview, production and commercial verification are pending.

The legacy `/yacht-charter-special-offers` URL now has a permanent redirect to the Crewed Charters offers section. The offers section appears before featured yachts so loading those listings does not move the redirect target. When no offers can be shown, the section links to the existing proposal form for upcoming offers. Local Chromium checks passed at 1440, 768, 390 and 320 px. Production release awaits review.

### Crewed Charters planning bar (Implemented for review)

The Crewed Charters hero offers free yacht recommendations through **Find Yachts for My Trip**. **Ask Our Concierge** sits to the right of the introduction on desktop and below it on mobile. Both buttons open the same charter concierge session, which asks about destination and group size before suggesting yachts. Special offers and featured yachts follow the concierge section. Preview and production verification are tracked separately.

### Crewed Charters offer photo links (Implemented for review)

The photo and yacht name on each special-offer card open the same yacht detail page. The separate enquiry link remains available. The Crewed Charters browser tests exercise the photo link on mobile and desktop. Preview and production verification are pending.

### Crewed Charters fleet loading (Implemented for review)

The Crewed Charters page caches verified featured yacht and special-offer results for revalidation every five minutes. Crew checks are batched and share pending requests when the same yacht appears in both sections.

A failed crew lookup during a featured yacht refresh preserves the previous verified list when available. On a cold cache, the page can show the yachts it verified and retry the full selection on the next request.

### Caribbean special offers on the homepage (Implemented for review)

The homepage shows up to three offers from the Caribbean and Bahamas immediately after Choose Your Style, with active offers first. View all special offers opens the full Crewed Charters list. Preview and production verification are pending.

The photo and yacht name on each homepage offer open the same yacht detail page. The offer enquiry link opens that yacht's enquiry section.

The `[homepage-special-offers]` server log records the specials lookup, catalogue pages and crew checks, with rate-limit waits and fetch time measured separately. In the local production build with live CYA data, the first load spent 4.0 seconds walking ten catalogue pages. A separate fixture test reproduced a 33.8-second wait for a catalogue request's rate-limit slot. Production timing verification is pending release.

### Post-launch sitemap and URL cleanup (Implemented for review)

The main and blog sitemaps list the exact URLs served by Next.js. Page canonicals use the same URLs. Verified legacy aliases redirect straight to their destinations, and former Sail & Stay query links preserve attribution while removing the former route selector. Seven unresolved legacy pages are excluded from the change. Production verification and Search Console resubmission follow the maintainer release.

### Priority legacy redirects (Implemented for review)

The [legacy yacht URL audit](docs/migration/legacy-yacht-redirects.md) identifies and tests precise redirects for nine yacht listings, three fleet paths, the Songbird query link and the old bareboat landing. The remaining product URLs need confirmed vessel identities or a retirement decision before the public-domain cutover.

### Homepage to Managed Yachts navigation (Implemented for review)

The homepage fleet section uses “Best BVI crewed charters” as its heading.

The Managed Yachts link opens a page that shows its heading and an accessible loading message while the directory checks the fleet feed.

### Managed Yachts roster additions (Implemented)

The Managed Yachts directory includes LYRA, MAIA, CYRUS, BIA and FOXY LADY. Each entry uses the existing CYA record and catalogue link. The CYA details confirm each yacht’s identity, builder, public visibility and MCC association. Preview and production verification are pending.

### Yacht charter guest reviews (Implemented)

The [reviews page](src/app/reviews/page.tsx) preserves the [MCC public reviews canonical](https://www.mycaribbeancharters.com/reviews/) with all 16 published testimonials, their Facebook links and locally optimized thumbnails from the source page. The hero uses the existing MCC Caribbean water image. The homepage and footer link to the reviews, and the page uses the site's existing proposal flow. The legacy Google widget has an empty Place ID. Preview verification and production verification are tracked separately.

### Destinations hub and legacy destination guides (Implemented for review)

The destination hub, homepage destination cards, and navigation point directly to six destination guides. Four guides use their established WordPress route, with page-specific permanent aliases for the previous Next.js route. Three regional guides preserve multi-island search intent. The package replaces unverified destination imagery where the MCC WordPress inventory supplies a location-matched image and uses text treatments where replacement imagery is outstanding. See the [destination audit](docs/migration/destinations-hub.md) for sources and review items. Preview and commercial approval are tracked separately.

The destination hub serves pre-sized, lazy-loaded JPEG copies of its six existing photographs. This removes the request-time image conversion from the hub after mobile WebKit timed out on generated versions of the Grenadines and Antigua photos.

### MCC AI Charter Concierge (Implemented for review)

Find my perfect Yacht, Let our experts guide you, and Start Planning open the same concierge conversation on the homepage. Start Planning also opens the concierge on supported destination pages. Search uses the existing CYA catalogue and the MCC fleet register. Guests can refine matches before sharing an email and can request availability or a broker-reviewed courtesy hold. Each match shows a verified reason it fits the trip. When CYA supplies a weekly rate for the party size, the card shows the yacht total and an equivalent per-guest, per-night estimate, with published terms and fees where available. Shortlists use guest-only notifications through the existing private enquiry outbox. Preview acceptance, commercial review and the production release remain separate milestones.

### Managed yacht navigation (Implemented)

The managed fleet directory renders its roster links while Central Yacht Agent verifies listings and supplies photos. The directory keeps its roster links if that lookup exceeds three seconds. Yacht links show an opening status, and catalogue yacht pages load similar-yacht recommendations after rendering the selected yacht. Production release and verification are pending. [Managed yacht directory](https://www.mycaribbeancharters.com/managed-yachts)

### Catalogue yacht status and proposal handoff (Implemented for review)

Catalogue yacht pages resolve the listing before streaming supplementary details so a confirmed missing yacht returns HTTP 404. Valid yacht pages record the verified listing ID and name once rendered. The proposal flow can carry that yacht forward with the guest’s destination and campaign context. Production verification is pending.

### Similar-yacht recommendation deadline (Implemented for preview)

Catalogue yacht pages give the recommendations section three seconds to load. When the deadline expires, the page finishes without the section. That request stops its shortlist lookups, and other pages can still use the shared catalogue refresh. Preview verification is tracked separately from production release.

### Yacht detail request priority and managed yacht photos (Implemented for preview)

The main catalogue yacht lookup and live availability can use eight reserved CYA request slots per server instance. Background work shares the same 40-request window. Aquanimity and ATLAS render their verified hero and gallery photos immediately. They use live photos when available within three seconds and keep the verified set when the lookup times out or provides no usable images. Preview verification and production release are tracked separately.

The Managed Yachts directory starts with verified photos for all 12 yachts in the full-management register. The cards keep the same photo dimensions while CYA responds and retain their verified photos on a failed or slow lookup. Live verification still removes yachts when CYA confirms a mismatched or unpublished listing.

### Yacht detail recovery and BVI rotation reporting (23 December 2026)

Preview candidate. Retry a transient detail read once within the same deadline, retain confirmed 404s and offer recovery links if no verified details are available. Log the BVI batch, fleet and successful IDs alongside LOOMA. Preview verified the offline recovery links and invalid ID response. Six transport checks passed. Four overlapping rotations each cover all 20 BVI yachts plus LOOMA. Production verification pending.

### CYA request queue (23 December 2026)

Preview candidate. Move catalogue cache hits ahead of the rate gate, coalesce simultaneous yacht reads and reserve five of forty slots for primary details. The existing 20 BVI and LOOMA refresh paths remain separate. Verify queue behaviour, preview recovery and live data independently.

### CYA calendar and featured crew protection (23 December 2026)

Preview candidate. Share successful calendar reads in staggered five-minute windows ahead of the rate gate. Merge local ranges separately. Crew verification yields at 27 admissions, search retains 32, yacht-page reads 35 and detail reads 40. Reduce crew batches, retry transient failures once and retain the verified featured list on incomplete refresh. Queue logs distinguish time spent waiting from time until the next slot. No changes to the database pilot, redirects or firewall. Live provider and commercial verification pending.

### Special offers management (23 December 2026)

Preview candidate. Staff can filter and search saved offers, refresh the CYA list without editing saved terms, review duplicate titles and restore archived offers as drafts. Expired approved offers automatically appear in both Expired and Archived using BVI dates. Manual homepage choices come first, followed by approved Crewed Charters offers in deadline order with one card per yacht. Permanent deletion requires the staff-only delete migration and confirmation. Staff workflow and production verification pending.

### CYA specials refresh (23 December 2026, preview)

Staff refresh reads current specials and a fresh catalogue. Area choices come from the catalogue or CYA operating areas independently of matching offers. Empty results explain the filtering stage. A failed refresh leaves the previous list visible with selection disabled. No changes to publication or saved offers.

### CYA specials response diagnostics (23 December 2026, preview)

Report received and rejected records before eligibility checks. Retry an empty list once within a shared timeout. Log counts only. Accept trimmed yacht IDs, explicit yacht_id fields and MongoDB ObjectId wrappers. Production response shape remains unverified.

### BVI Charter Advisor comparison preview — In progress

Guest selector and Value, Premium and Luxury examples use the supplied screenshot, MCC Sail & Stay photos, the published ATLAS roster image and existing Advisor assets. Release authorized. The live comparison uses the Advisor catalogue and the preview branch uses sample inventory. Production verification pending.
