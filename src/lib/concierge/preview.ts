import "server-only";
import { managedYachtPreviews } from "@/lib/managed-yacht-previews";
import type { Yacht } from "@/lib/cya";

// No runtime switch or request parameter can enable fixtures on the live site.
// Only the advisor PR preview without a configured catalogue uses these examples.
export function advisorFixtureMode() {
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
  return { areas, yachts };
}
