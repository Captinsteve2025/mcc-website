import "server-only";
import { managedYachtPreviews } from "@/lib/managed-yacht-previews";
import type { Yacht } from "@/lib/cya";

// No runtime switch or request parameter can enable fixtures on the live site.
// The price comparison review always uses samples. Earlier demos require an unconfigured catalogue.
export function advisorFixtureMode() {
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_TARGET_ENV !== "production"
    && process.env.VERCEL_GIT_COMMIT_REF === "codex/advisor-price-preview") return true;
  return process.env.VERCEL_ENV === "preview" && process.env.VERCEL_TARGET_ENV !== "production"
    && ["codex/bvi-ai-charter-funnel", "codex/advisor-discovery"].includes(process.env.VERCEL_GIT_COMMIT_REF ?? "")
    && !process.env.CYA_API_KEY && !process.env.CYA_API_BASE;
}

// Public season fields checked against the four MCC roster IDs on 20 Dec 2026.
// Each array starts at two guests. The listed seasons for each yacht had the
// same USD rate schedule. No calendar, operator data or availability is stored.
const areas = [
  { id: "12", name: "Caribbean Leewards" },
  { id: "13", name: "Caribbean Virgin Islands (BVI)" },
  { id: "14", name: "Caribbean Virgin Islands (US)" },
  { id: "15", name: "Caribbean Virgin Islands (US/BVI)" },
  { id: "16", name: "Caribbean Windwards" },
];
const schedules: Record<string, number[]> = {
  AQUANIMITY: [24600, 24600, 24600, 25300, 26000, 26700, 27400],
  ATLAS: [43000, 43500, 44000, 44500, 45000, 45500, 46000],
  ATHENA: [32000, 32000, 32000, 32500, 33000, 33500, 34000, 34500, 35000],
  ESCAPADE: [32000, 32000, 32000, 32500, 33000, 33500, 34000],
};

// Preview-only BVI eight-guest rate examples captured 21 Dec 2026.
// The dates below describe the fixture window, never live availability.
const sampleRates = [
  {
    "id": "69ea68802e21268801ac8cb1",
    "yachtName": "SEAHOME II",
    "pax": 10,
    "cabins": 5,
    "main_image": "https://cya.sfo3.cdn.digitaloceanspaces.com/yachts/69ea68802e21268801ac8cb1/brochure1_20260608133003_162fb6ab.jpg",
    "price": 67000
  },
  {
    "id": "6ac94712715ca71bf8c1a0ab",
    "yachtName": "IMLADRIS (Winter Season)",
    "pax": 8,
    "cabins": 4,
    "main_image": "https://cya.sfo3.cdn.digitaloceanspaces.com/yachts/69f38cb93c03330912dce8c6/brochure1_20260528143503_61b9c9f8.jpg",
    "price": 100000
  },
  {
    "id": "6adbaed870f70e55ebea68cc",
    "yachtName": "LYRA",
    "pax": 8,
    "cabins": 4,
    "main_image": "https://cya.sfo3.cdn.digitaloceanspaces.com/yachts/6adbaed870f70e55ebea68cc/1795018229_6afdcdf5ae977_6adbaed870f70e55ebea68cc_main_image.jpg",
    "price": 28000
  },
  {
    "id": "6adbb8a5d6082c218ce06a71",
    "yachtName": "MAIA",
    "pax": 8,
    "cabins": 4,
    "main_image": "https://cya.sfo3.cdn.digitaloceanspaces.com/yachts/6adbb8a5d6082c218ce06a71/1794840386_6afb1742dbb70_6adbb8a5d6082c218ce06a71_main_image.jpg",
    "price": 28000
  },
  {
    "id": "69fb242efe20934fe4dc8aec",
    "yachtName": "Elation",
    "pax": 10,
    "cabins": 5,
    "main_image": "https://cya.sfo3.cdn.digitaloceanspaces.com/yachts/69fb242efe20934fe4dc8aec/brochure1_20260517155003_c2d17a3c.jpg",
    "price": 26500
  }
];

export function advisorFixtures() {
  if (!advisorFixtureMode()) throw new Error("Advisor fixtures are disabled");
  const yachts: Yacht[] = managedYachtPreviews.flatMap(({ id, name, guests, cabins, image }) => {
    const prices = schedules[name]?.map((price, index) => ({ paxes: index + 2, price }));
    if (!prices) return [];
    const atlas = name === "ATLAS";
    const aquanimity = name === "AQUANIMITY";
    const seasonAreas = areas.filter(area => atlas ? area.id === "15" : !aquanimity || area.id !== "12").map(area => area.name);
    const dates = atlas ? [["2026-10-01", "2027-04-30"]] : [
      ["2026-11-01", "2027-04-30"], ["2027-05-01", aquanimity ? "2027-10-31" : "2027-08-15"], ["2027-11-01", "2028-04-30"],
    ];
    return [{
      id, yachtName: name, pax: guests, cabins, main_image: image, viewyacht_show: true,
      yachtType: atlas ? "power_catamaran" : "catamaran", seasonAreas,
      seasons: dates.map(([start_date, end_date]) => ({
        start_date, end_date, prices, base_price: prices[0].price, location_areas: seasonAreas,
        currency: "USD", charter_type: atlas ? "All Inclusive" : "Inclusive",
      })),
    }];
  });
  if (process.env.VERCEL_GIT_COMMIT_REF === "codex/advisor-price-preview") {
    // Supplied design example. Only the eight-person weekly rate was provided.
    const seasonAreas = [areas[1].name, areas[3].name];
    yachts.push({
      id: "6ab6870ed2f6223ab118f2ff", yachtName: "SONGBIRD", pax: 10, cabins: 5,
      viewyacht_show: true, yachtType: "catamaran", seasonAreas,
      seasons: [{ start_date: "2026-11-01", end_date: "2027-04-30",
        prices: [{ paxes: 8, price: 33000 }], location_areas: seasonAreas,
        currency: "USD", charter_type: "Inclusive" }],
    } as Yacht);
  }
  if (process.env.VERCEL_GIT_COMMIT_REF === "codex/advisor-discovery") {
    const seasonAreas = [areas[1].name, areas[3].name];
    for (const { price, ...details } of sampleRates) {
      yachts.push({
        ...details, viewyacht_show: true, yachtType: "catamaran", seasonAreas,
        seasons: [{ start_date: "2026-11-01", end_date: "2027-04-30",
          prices: [{ paxes: 8, price }], location_areas: seasonAreas,
          currency: "USD", charter_type: "Inclusive" }],
      } as Yacht);
    }
  }
  return { areas, yachts };
}
