/**
 * BVI catamaran cache pilot, selected from the live CYA BVI catamaran search
 * on 2026-12-22 (pages 1-2). Fixed identities prevent silent expansion.
 * LOOMA remains a separate legacy production pilot.
 * Verify publication, yacht type and BVI cruising area on each live refresh.
 */
export const LOOMA_CYA_ID = "69f33f20b5a1600bf78586e5";

export const BVI_PILOT_YACHTS = [
  {
    "id": "6a023831ce6b8709506dfeed",
    "name": "CUAN LAW"
  },
  {
    "id": "6ac94712715ca71bf8c1a0ab",
    "name": "IMLADRIS (Winter Season)"
  },
  {
    "id": "69f33df0b5a1600bf785869e",
    "name": "ENDLESS HORIZON"
  },
  {
    "id": "69f33df2b5a1600bf78586a2",
    "name": "MISCHIEVOUS"
  },
  {
    "id": "69f3a3393c03330912dcea30",
    "name": "ENTRE4"
  },
  {
    "id": "6a023755ce6b8709506dfee5",
    "name": "OHANA"
  },
  {
    "id": "6a9f1ae9afb16b74d50de80a",
    "name": "MY TY"
  },
  {
    "id": "69f2eb8c1c2288e109f2bb1e",
    "name": "MAGIC MOMENTS"
  },
  {
    "id": "69f35f85b5a1600bf78587a6",
    "name": "SHADES OF GREY"
  },
  {
    "id": "69f36c0cb5a1600bf7858820",
    "name": "Thira 80"
  },
  {
    "id": "69f83a8e8ae166becdd09df5",
    "name": "VIVA LA VIDA"
  },
  {
    "id": "69fb24a0fe20934fe4dc8aed",
    "name": "Belldia"
  },
  {
    "id": "6a119ce664cd9efb7826cdc9",
    "name": "A-PLAN"
  },
  {
    "id": "69f33f1fb5a1600bf78586e2",
    "name": "REVA NUI"
  },
  {
    "id": "69f34f7cb5a1600bf7858727",
    "name": "ONE PLANET"
  },
  {
    "id": "69ea676b2e21268801ac8ca7",
    "name": "SEMPER LUX"
  },
  {
    "id": "69ea67842e21268801ac8ca8",
    "name": "AEOLUS 77"
  },
  {
    "id": "69f392463c03330912dce919",
    "name": "ODYSSEY"
  },
  {
    "id": "69f33eb7b5a1600bf78586c2",
    "name": "ZINGARA"
  },
  {
    "id": "69f33eb8b5a1600bf78586c3",
    "name": "TRANQUILITY"
  }
] as const;

export const BVI_PILOT_IDS: readonly string[] = BVI_PILOT_YACHTS.map(({ id }) => id);
const bviPilotIdSet = new Set<string>(BVI_PILOT_IDS);
export function isBviPilotYacht(id: string): boolean {
  return bviPilotIdSet.has(id.toLowerCase());
}
