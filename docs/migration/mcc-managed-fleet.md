# MCC managed fleet and homepage

The [fleet register](../../src/lib/mcc-fleet-register.ts) gives MCC a single place to maintain management classifications and homepage eligibility by CYA ID. Reconciliation used the existing MCC managed-yacht pages, MCC's public BVI fleet page, reviewed MCC operational records, and read-only CYA search and detail calls on 6 December 2026. CYA confirms the listing identity, published charter programme, operating areas and guest-facing figures. MCC confirms the scope of management. [Public BVI fleet page](https://www.mycaribbeancharters.com/sail-stay-bvi/bvi-yachts/)

| Classification | Register rule |
| --- | --- |
| Full management | MCC oversees day-to-day operations, including crew and maintenance coordination, alongside charter administration. Eligible crewed listings take first priority. |
| Management Lite | MCC has a confirmed operational service role with a narrower remit. Eligible crewed listings can fill remaining places after full management. No reviewed vessel was assigned this tier in the initial register. |
| Clearing house only | MCC provides charter clearing, administration, or marketing services. These entries are ineligible for the homepage and the managed badge. |
| Pending review | MCC's management scope or the yacht's charter programme or readiness needs confirmation. Homepage promotion stays off while the entry is reviewed. |

## Reconciliation

| CYA vessel | CYA ID | Management and placement |
| --- | --- | --- |
| AQUANIMITY · Dufour 48 | `6a02975bce6b8709506dffee` | Full management. Published VI crewed seasons, 48.23 ft, 8 guests, 4 cabins, USD 24,600 from the live seasonal base rate. |
| ATLAS · Aquila 54 | `6ad1205f98bf0985e90c6763` | Full management. Published combined USVI/BVI crewed season, 54 ft, 8 guests, 4 cabins, USD 43,000. CYA gives model year 2025 and the legacy MCC page lists 2024. The homepage omits model year. The legacy content owner should resolve the discrepancy. |
| ATHENA · Lagoon 50 | `6a873c1014a03f6e63589afd` | Full management. Published VI crewed seasons, 50 ft, 10 guests, 5 cabins, USD 32,000. |
| ESCAPADE · Lagoon 51 | `6af35196bf0715879cfe009e` | Full management. Published VI crewed seasons, 51 ft, 8 guests, 4 cabins, USD 32,000. |
| AD ASTRA · Bali 5.4 | `6a082e23ce6b8709506e0234` | Full management confirmed by MCC. Include in the Managed Yachts directory. |
| AQUATIC ODYSSEY · Bali Catspace | `69f83c328ae166becdd09e57` | Full management confirmed by MCC. Include in the Managed Yachts directory. CYA publishes three guest cabins and a two-person crew profile. The BVI fleet page describes four cabins and one crew. |
| SAINT SOPHIE · Fountaine Pajot 58 | `6a885b2c7c04d5d8b0e5fe8c` | Pending crew and tier confirmation. CYA has an all-inclusive season and supplies no crew profile. |
| SEA MONKEYS · Fountaine Pajot Elba 45 | `6a947ca05e5fe48061ee4ea5` | Full management confirmed by MCC. Include in the Managed Yachts directory. CYA publishes a captain-only crew profile. |
| LYRA · Bali Catamarans | `6adbaed870f70e55ebea68cc` | Full management confirmed by MCC. Include in the Managed Yachts directory. |
| MAIA · Bali Catamarans | `6adbb8a5d6082c218ce06a71` | Full management confirmed by MCC. Include in the Managed Yachts directory. |
| CYRUS · Bali Catamarans | `6adbba11d6082c218ce06a77` | Full management confirmed by MCC. Include in the Managed Yachts directory. |
| BIA · Bali Catamarans | `6adbb8d57ba3c3e2b41959c5` | Full management confirmed by MCC. Include in the Managed Yachts directory. |
| FOXY LADY · Lagoon | `6afc825285fdcc1d477acaa9` | Full management confirmed by MCC. Include in the Managed Yachts directory. |
| SONGBIRD · Royal Cape 57 | `6ab6870ed2f6223ab118f2ff` | Clearing house only. MCC's public BVI fleet page currently groups SONGBIRD under management. Flag for the content assignment. |

The ATLAS and ESCAPADE searches returned other yachts with the same name. AD ASTRA also returned two namesakes. The register uses the verified IDs for the Aquila 54, Lagoon 51 and Bali 5.4 respectively. The LYRA and MAIA searches also returned namesakes. The register uses the public Bali Catamarans records whose CYA manager is My Caribbean Charters. New and onboarding vessels await review before public inclusion.

## Maintaining the register

1. Confirm the management scope and charter programme with MCC. Keep contract terms and private records in the existing internal systems.
2. Search CYA by name, then confirm the exact ID using the builder, model and specifications on the detail record. Check the current or next published season, Virgin Islands operating area, crew, genuine photo, guest capacity, guest cabins and weekly rate before enabling the homepage flag.
3. Set the classification and homepage flag in the register. Within a management tier, array order is homepage priority. Disable the flag when a vessel is paused or under review. The homepage reads the shared CYA client, skips invalid, hidden or unavailable listings, and promotes at most four. A missing vessel does not trigger a substitute outside the register.
4. Run the homepage browser spec and verify the exact preview with CYA data. For public copy, use the card's shared CYA yacht detail route and the rate's published season and currency.

## Migration and handoff

- The approved edit is the Next.js homepage collection at `/`. The baseline Next.js title is “My Caribbean Charters | Luxury Yacht Charters in the Caribbean”, with the existing global description, robots and structured data. The rendered baseline homepage has no explicit canonical. The public homepage remains at `https://www.mycaribbeancharters.com/`. The public title is “Caribbean Yacht Charters | My Caribbean Charters”. The homepage CTA now links to the live catalogue at `/charter-yachts`, with each card linking to `/charter-yachts/<CYA ID>`. This assignment has no redirect request. [Public homepage](https://www.mycaribbeancharters.com/) · [Deployed Next.js reference](https://mcc-website-one.vercel.app/)
- The homepage keeps the navy, orange and warm ivory styling, Playfair Display heading and the existing CYA photo component. Each photo is the live detail record's CYA image. The layout follows the homepage section hierarchy and the card treatment on the Bahamas and BVI references. [Bahamas reference](https://mcc-website-one.vercel.app/destinations/bahamas) · [BVI reference](https://mcc-website-one.vercel.app/destinations/british-virgin-islands)
- The BVI Managed Yachts assignment should use this register for classification and verified CYA identity. Resolve differences on the public fleet page with the content owner and review which additional listings belong on that page. Preserve `/sail-stay-bvi/bvi-yachts/`, `/managed-yachts` and the existing vessel URLs in that assignment's SEO review. Current site enquiry forms and routing stay under their existing ownership. [Product improvement register](../../MCC_PRODUCT_IMPROVEMENT_REGISTER.md)
- Technical lead, Lady and broker review are tracked on the draft PR. Reviewers should confirm the commercial classifications, homepage order, imagery and public managed-fleet handoff before release.

## Verification evidence

- Node 22.23.5 with the npm lockfile. Typecheck, lint and production build passed. ESLint reported 11 pre-existing warnings.
- The local desktop and mobile Chromium fixture suite passed 29 tests, with nine checks skipped for the other viewport profile. The homepage checks verified four cards at 1440 px, two visible at 768 px, and touch swipes at 390 and 320 px. They also checked keyboard controls, zero horizontal page overflow, the clearing-house exclusion, the published-season selection and both yacht and catalogue navigation. Fixture images demonstrate the layout independently of the CYA CDN. [1440 px](../../qa-evidence/homepage-managed-fleet/1440.png) · [768 px](../../qa-evidence/homepage-managed-fleet/768.png) · [390 px](../../qa-evidence/homepage-managed-fleet/390.png) · [320 px](../../qa-evidence/homepage-managed-fleet/320.png)
- Three live CYA areas and the four selected detail records matched the rendered homepage data in a read-only production-build run. The Cloud network policy blocked the photo CDN and WebKit download locally. The exact Vercel Preview and the full GitHub check are recorded on the draft PR.

## Product improvement register handoff

**MCC managed fleet and homepage (Implemented for review).** The homepage uses the MCC fleet register and live CYA detail records for four eligible full-management crewed yachts. The browser suite verifies the four responsive layouts, managed-card selection, carousel and catalogue handoff. Commercial and live Preview acceptance are pending.

PR #5 owns the active update to the shared product register. The technical lead can record this entry after coordinating that change. See [this draft's exact preview and verification evidence](https://github.com/Captinsteve2025/mcc-website/pull/11).
