# Legacy yacht URL audit

Reviewed the 36 legacy product URLs with organic clicks in the Nov. 8–Dec. 5, 2026 Search Console baseline. Compared the WordPress vessel details with the current CYA catalogue and public detail records. The redirect list records nine verified product matches plus the old BVI fleet, Athena, Sea Monkeys, BVI bareboat and Songbird entry points.

Three examples need particular care.

- **Atlas** at `/product/atlas-3/` is the 55 ft Bali Catamarans vessel. The separate Aquila managed listing is a namesake.
- **Allegra** at `/product/allegra/` is the Ferretti 80 operating in Mumbai. The current same-name Bali Catamarans vessel is a different boat.
- **Aria** is a Southern Wind vessel on the old site, while the CYA name match is a Lagoon. The WooCommerce **Olga** is a 48 ft Dufour, while its CYA namesake is a 30.3 m Cantieri di Pisa vessel.

The 27 unresolved product paths need a vessel ID or an approved disposition before cutover. They remain out of the redirect list.

| Unresolved legacy slugs | Finding |
| --- | --- |
| `allegra`, `aria-2`, `olga` | Conflicting builder or vessel specifications |
| `ad-astra-3`, `ahava` | Namesake or insufficient source evidence |
| `xxx`, `elyse`, `evelyn`, `teleost`, `bodhisattva-2`, `cervantes`, `coral-ocean`, `don-voyage`, `eclipse`, `five-waves`, `gacrux`, `great-escape-iv`, `le-grand-bleu`, `lumir-2`, `maxwell`, `neptune`, `nerissa`, `northern-explorer-adventures`, `saudade`, `sonician`, `sunset-2`, `tamara-ii` | No exact public name match in the CYA catalogue read on Dec. 8 |

The existing trailing-slash normalization may precede a permanent mapping for WordPress URLs ending in a slash. Campaign parameters are retained.

The live legacy preference-sheet URL still needs a separate disposition. The existing charter guide can be a candidate only if guests can still reach the relevant sheet.
