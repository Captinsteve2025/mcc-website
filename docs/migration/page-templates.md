# MCC page templates

Start with the matching brief below and the [mandatory acceptance criteria](workflow.md#mandatory-acceptance-criteria). Use Next.js App Router with server-rendered copy and explicit page metadata. Keep client JS to interactive sections. Use the [styling packet](../../BRAND_GUIDE.md), existing [Header](../../src/components/Header.tsx), [Footer](../../src/components/Footer.tsx), [Button](../../src/components/ui/button.tsx) and [Card primitives](../../src/components/ui/card.tsx). Check the behaviour of any component before adopting it. Confirm that a CTA reaches a working existing route and that galleries or other responsive components preserve keyboard access. Retain Playfair Display, Inter, navy, orange, ivory and white.

## Common template fields

```text
Page type and visitor's main question
Current public URL, canonical, title, description and search intent
Approved Next.js route, canonical and any redirect request
Title, description, H1, social image and relevant index/schema settings
Source copy, commercial fact sources, image rights and alt text
Section order, approved related links and primary CTA destination
Files, approvers, responsive evidence and page-specific tests
```

Use `Metadata` with `alternates.canonical` set to the full approved public URL and `openGraph.url` aligned with it where applicable. Record changes to indexed headings, metadata, sections and linked assets. Confirm canonical host and slash policy with the lead. Reuse existing imagery with confirmed rights and geographic context. Set responsive `sizes`, reserve dimensions or aspect ratio, prioritize the hero when appropriate and lazy-load below-the-fold images. Provide meaningful alt text for informative imagery.

## Destination page

Use this brief for visitors comparing where to charter. The [Bahamas](../../src/app/destinations/bahamas/page.tsx) and [BVI](../../src/app/destinations/british-virgin-islands/page.tsx) pages show the existing visual hierarchy. Confirm their legacy yacht and enquiry links independently before reusing patterns.

1. **Hero** — destination-specific H1 and image, short charter proposition, link to verified destination-filtered catalogue and secondary proposal action.
2. **Why charter here** — geographic highlights, distinct island or anchorage cards, approved photography and practical arrival context.
3. **Yachts and charter formats** — working catalogue entry; show specific vessels only with approved regional inventory. Explain any seasonal or operating limits from a verified source.
4. **Sample itinerary and planning** — short regional route preview, season and access notes, and a descriptive link to the approved standalone itinerary if available.
5. **Related pages and enquiry** — links to the most relevant guides and an approved proposal route. Check destination context carries through where supported.

## Itinerary page

Use this brief for guests picturing a specific trip. The [BVI destination sample](../../src/app/destinations/british-virgin-islands/page.tsx) and [Sail + Stay itinerary content](../../src/app/sail-stay-bvi/content.ts) show MCC's existing day-by-day structures. Confirm the approved trip duration and public intent before creating a standalone route.

1. **Hero** — route name, trip length with days and nights clearly stated, and illustrative departure/return context.
2. **At a glance** — checked embarkation and disembarkation points, route outline, one responsive map if available and licensed. Add text for essential map details.
3. **Day-by-day route** — ordered list with day, stop, optional activities and sourced distances where helpful. Use one approved image per featured stop when available. Keep all essential content readable on mobile and with keyboard navigation.
4. **Planning notes** — cabin or private charter context as appropriate. Explain weather, captain discretion and access constraints. Verify park and border claims and label the route as a sample.
5. **Related pages and enquiry** — link to the destination, relevant planning articles and approved proposal CTA. Coordinate the parent summary so each URL serves a distinct intent.

## Commercial landing page

Use this brief for a charter style or package. The [BVI cabin charter landing](../../src/app/bvi-cabin-charter/page.tsx) and [Sail + Stay](../../src/app/sail-stay-bvi/page.tsx) are commercial references. Use their visual patterns when relevant. Their service workflows have dedicated owners.

1. **Hero and conversion action** — approved name, audience, commercial benefit and a verified proposal CTA.
2. **Package at a glance** — inclusions, exclusions, ideal party, typical duration and locations. Attribute eligibility, availability and terms to approved sources.
3. **Options and evidence** — approved yacht or package cards, imagery, itinerary examples and why guests might choose each. Keep prices tied to the source, currency, duration, party size, applicable dates and fees.
4. **Guest decision support** — explain how enquiry and confirmation work, conditional fees and any approved FAQs.
5. **Enquiry and onward links** — use the existing approved flow and verify the handoff. Link to relevant destination and planning pages.

## Editorial article

Use this brief for planning, history, pricing or destination inspiration. The [BVI history article](../../src/app/history-of-the-british-virgin-islands-a-legacy-of-exploration-colonization-and-culture/page.tsx), [BVI hidden gems lookbook](../../src/app/top-5-hidden-gem-destinations-in-the-british-virgin-islands-for-your-next-yacht-charter/page.tsx) and [BVI cost guide](../../src/app/bvi-yacht-charter-cost/page.tsx) are references. The existing cost-guide component includes Sail + Stay-specific links. Check the CTA context before reusing it.

1. **Hero and lead** — article H1 and a direct answer or framing paragraph that matches the established query intent. Retain the approved author/date and article metadata where applicable.
2. **Sections** — informative H2s, descriptive links, and photos or illustrations only where they add context. Use anchor navigation when it serves a longer article.
3. **Evidence** — identify sources for operating guidance and commercial facts. For pricing, separate examples, typical inclusions, exclusions and variable or quotation-dependent charges.
4. **Related reading and CTA** — links to the source destination or relevant commercial landing and a low-friction approved enquiry path.
