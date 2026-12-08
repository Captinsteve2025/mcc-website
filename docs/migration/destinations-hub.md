# Destinations hub and route review

The package starts from collaborate at `09f8ef142db0934024206107dadd517bc8f556b2`. The public Vercel reference returned 404 for `/destinations` on 8 December 2026. The scoped package includes the hub, destination cards, Destinations menu and footer links, destination guides, and route-specific aliases. The navigation diff is for technical lead review in the draft. It uses existing booking components and the existing catalogue.

## Route inventory

The [legacy public site](https://www.mycaribbeancharters.com/) returned 200 for all nine historic content paths below, using their slash-ending WordPress form. The SEO migration workbook supplied the legacy search evidence. The existing site references were also checked for the six catalogue filters. Each returned HTTP 200 and rendered ten listing cards on the first page with no unmapped-area warning at check time. That confirms the endpoint and selected area can render. The broker still needs to spot-check actual operating areas and any border or anchoring guidance.

| Guide | Previous Next.js route | Proposed served path and canonical | Changes and review |
| --- | --- | --- | --- |
| British Virgin Islands | `/destinations/british-virgin-islands` | `/the-british-virgin-islands` | Restore the historical path as the live guide. Keep the BVI fleet and proposal links and legacy article links. Redirect the Next.js alias. |
| US Virgin Islands | `/destinations/us-virgin-islands` | `/us-virgin-islands` | Keep the existing alias and guide. Replace the guide hero and social image with the Cruz Bay photo. Existing canonical has a trailing slash. |
| St Martin, Anguilla & St Barths | `/destinations/st-martin` | `/st-martin-aguilla-st-barths` | Preserve three-island intent. Existing itinerary names each island. Remove sample yacht cards and repeat-stock imagery. Replace the broken search CTA. |
| St Vincent & the Grenadines | `/destinations/grenadines` | `/st-vincent-the-grenadines` | Keep the historic island-chain scope. Remove sample yacht cards, fixed counts, unsupported savings and repeat-stock imagery. |
| Bahamas | `/destinations/bahamas` | `/the-bahamas` | Keep the existing guide and alias. Keep the Nassau and Exumas planning links. Existing canonical has a trailing slash. |
| Antigua | `/destinations/antigua` | `/antigua` | Preserve English Harbour, Antigua and Barbuda content. Remove sample yacht cards, fixed counts, unsupported savings and repeat-stock imagery. |
| Virgin Islands | No equivalent | `/virgin-islands` | Keep the established BVI and USVI comparison and cross-border planning purpose. Link to both dedicated guides. |
| Leeward Islands | No equivalent | `/leewards` | Restore a separate regional guide. The register records 7,257 annual impressions for the legacy page. Keep St Martin, Anguilla, St Barths and Antigua planning in one place. |
| Windward Islands | No equivalent | `/windwards-islands` | Restore the southern Caribbean planning route. Link to the Grenadines guide and advise on longer St Lucia or Grenada itineraries. |

The four new aliases preserve repeated and ordinary query parameters. They are scoped to the older Next.js paths. The sitewide slash policy, sitemap, launch redirects and any redirects outside these guide paths are separate SEO decisions. The old marketing paths appear in existing article and charter links. Those pages keep their existing handoffs through the page-specific aliases.

## Photo audit

The four reused photographs are already in the MCC WordPress import and were visually checked against their source subject and article context. The [WordPress media inventory](charter-blog-media.json) records the exact original asset URLs. Location evidence and prior use are recorded below. The underlying reuse licences are pending confirmation with the MCC photo owner before release.

| Placement | Prior asset or source | Decision |
| --- | --- | --- |
| BVI homepage, hub and guide hero | `bvi-the-baths.jpg` and `bvi-the-baths.webp` | Use `charter-blog/e46e4217c0aef3ba578e.webp`, the landscape photo from the MCC WordPress source `2026/04/The-Baths-scaled.jpg`. Visually checked against the granite pools at The Baths. |
| BVI guide anchorage photos | `bvi-hidden-gems/norman-caves.webp`, `bvi-hidden-gems/cooper-island.webp`, `sail-stay/anegada.webp`, `sail-stay/itinerary/white-bay.webp` | Retain the photos already used in the MCC hidden gems and Sail & Stay work. Confirm credit and usage rights with the content owner. Yacht-listing cards use CYA imagery with the corresponding verified ID. |
| USVI homepage, hub and guide hero | `usvi-snorkeling.jpg` and `usvi-snorkeling.webp` | Use `charter-blog/6873db313a713b6b1ebc.webp`, the MCC WordPress photo `2026/01/CRUZ-BAY-ST-JOHN-USVI-MCC.jpg`. The photo shows boats and the beach at Cruz Bay. |
| St Martin homepage, hub and guide | `st-martin-swimming.jpg` and repeated remote images | Remove the unverified homepage image, hero and anchorage photos from these placements. The text layout can accept approved Marigot or Simpson Bay hero photography, plus distinct Anguilla, Gustavia and anchorage images. |
| Grenadines homepage, hub and guide | Generic Unsplash beach as destination card and hero, plus repeated stock across anchorages | Use `charter-blog/88824d2c23804b9efa1a.webp`, the underwater Tobago Cays photo from MCC WordPress. Convert unverified anchorage photos to text cards. Seek approved Bequia, Mayreau and surface-level Tobago Cays photographs. |
| Bahamas homepage, hub and guide | `bahamas-exumas.jpg` and `bahamas-exumas.webp` | Use a text treatment on the homepage and hub. Keep the current guide and its existing Exumas aerial while MCC confirms the exact location, credit and usage rights. Source a cleared Exumas aerial for the expanded placements. |
| Antigua homepage, hub and guide | `antigua-beach.jpg` and repeated remote images | Use `charter-blog/a35449bd6b4ae247811b.webp`, the English Harbour coastal view from MCC WordPress. Convert unverified anchorage photos to text cards. Seek cleared close-ups of Nelson’s Dockyard and Barbuda. |

The same five remote Unsplash asset IDs were reused across multiple named places. These placements have been removed from the three affected guides. Text treatments are used on the regional guides until a location-matched editorial selection is cleared. No new licence was acquired.
