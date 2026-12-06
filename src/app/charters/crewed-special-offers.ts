import { cyaFetch } from "@/lib/cya";
import { candidateFromCatalogue, fetchFullCatalogue, regionsOverlap } from "@/lib/similar-yachts";
import { excludesCrewedCharter, verifyPublishedCrews } from "./featured-yachts";
import { getPublicOfferDiscounts, publicDiscountBadge } from "./public-offer-discounts";

const virginIslands = ["British Virgin Islands", "US Virgin Islands"];
const islandDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Tortola", year: "numeric", month: "2-digit", day: "2-digit",
});
const brokerTerms = /\b(?:commissions?|broker[\s-]+(?:only|comms)|agents?[\s-]+only|fam(?:iliari[sz]ation)?[\s-]+trip)\b/i;

function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function currentOfferYachtIds(specials: unknown[], today: string) {
  const latestOffers = new Map<string, { start: string; specialId: string }>();
  for (const value of specials) {
    if (!value || typeof value !== "object") continue;
    const { yachtId, specialId, specialTitle, specialDetails, start_date, end_date } = value as Record<string, unknown>;
    if (typeof yachtId !== "string" || !/^[a-f0-9]{24}$/i.test(yachtId)) continue;
    if (!isDate(start_date) || !isDate(end_date) || start_date > today || end_date < today) continue;
    const text = [specialTitle, specialDetails].filter(value => typeof value === "string").join(" ");
    if (!text.trim() || brokerTerms.test(text)) continue;
    const id = yachtId.toLowerCase();
    if (start_date > (latestOffers.get(id)?.start ?? "")) {
      latestOffers.set(id, {
        start: start_date,
        specialId: typeof specialId === "string" || typeof specialId === "number" ? String(specialId) : "",
      });
    }
  }
  return latestOffers;
}

export async function getCrewedSpecialOffers(limit = 6) {
  const response = await cyaFetch<{ specials?: unknown[] }>("/specials", { revalidate: 300 });
  if (!Array.isArray(response?.specials)) throw new Error("CYA did not return a specials list.");
  const today = islandDate.format(new Date());
  const offers = currentOfferYachtIds(response.specials, today);
  if (offers.size === 0) return [];

  const candidates = (await fetchFullCatalogue()).flatMap((record) => {
    const yacht = candidateFromCatalogue(record);
    if (!yacht || excludesCrewedCharter(record)) return [];
    const offer = offers.get(yacht.id.toLowerCase());
    if (!offer) return [];

    // The specials feed has no structured location. Restrict cards to yachts
    // whose published cruising areas are all in the BVI or USVI.
    const areas = regionsOverlap(virginIslands, yacht.regions);
    if (areas.length === 0 || areas.length !== yacht.regions.length) return [];
    const islands = regionsOverlap(areas, virginIslands);
    const area = islands.length === 2 ? "British & US Virgin Islands" : islands[0];
    return [{ id: yacht.id, name: yacht.name, image: yacht.image, area, ...offer }];
  }).sort((a, b) => b.start.localeCompare(a.start) || a.name.localeCompare(b.name));

  const [yachts, discounts] = await Promise.all([
    verifyPublishedCrews(candidates, limit),
    getPublicOfferDiscounts(),
  ]);
  return yachts.map(({ specialId, id, name, image, area }) => ({
    id, name, image, area,
    discountBadge: specialId ? publicDiscountBadge(discounts[`${id.toLowerCase()}:${specialId}`], today) : undefined,
  }));
}
