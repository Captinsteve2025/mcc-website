import { unstable_cache } from "next/cache";
import { cyaFetch } from "@/lib/cya";
import { homepageOfferTimings, logHomepageOfferTimings, timeOfferStep } from "@/lib/homepage-offer-timings";
import { candidateFromCatalogue, fetchFullCatalogue, regionsOverlap } from "@/lib/similar-yachts";
import { excludesCrewedCharter, verifyPublishedCrews } from "./featured-yachts";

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
  const latestOffers = new Map<string, string>();
  for (const value of specials) {
    if (!value || typeof value !== "object") continue;
    const { yachtId, specialTitle, specialDetails, start_date, end_date } = value as Record<string, unknown>;
    if (typeof yachtId !== "string" || !/^[a-f0-9]{24}$/i.test(yachtId)) continue;
    if (!isDate(start_date) || !isDate(end_date) || start_date > today || end_date < today) continue;
    const text = [specialTitle, specialDetails].filter(value => typeof value === "string").join(" ");
    if (!text.trim() || brokerTerms.test(text)) continue;
    const id = yachtId.toLowerCase();
    if (start_date > (latestOffers.get(id) ?? "")) latestOffers.set(id, start_date);
  }
  return latestOffers;
}

async function loadCrewedSpecialOffers(limit: number, today: string) {
  const timings = homepageOfferTimings.getStore();
  const response = await timeOfferStep(
    () => cyaFetch<{ specials?: unknown[] }>("/specials", { revalidate: 300 }),
    timings && ((ms) => { timings.specials.elapsedMs = ms; }),
  );
  if (!Array.isArray(response?.specials)) throw new Error("CYA did not return a specials list.");
  const offers = currentOfferYachtIds(response.specials, today);
  if (offers.size === 0) return [];

  const catalogue = await timeOfferStep(
    fetchFullCatalogue,
    timings && ((ms) => { timings.catalogue.elapsedMs = ms; }),
  );
  const candidates = catalogue.flatMap((record) => {
    const yacht = candidateFromCatalogue(record);
    if (!yacht || excludesCrewedCharter(record)) return [];
    const start = offers.get(yacht.id.toLowerCase());
    if (!start) return [];

    // The specials feed has no structured location. Restrict cards to yachts
    // whose published cruising areas are all in the BVI or USVI.
    const areas = regionsOverlap(virginIslands, yacht.regions);
    if (areas.length === 0 || areas.length !== yacht.regions.length) return [];
    const islands = regionsOverlap(areas, virginIslands);
    const area = islands.length === 2 ? "British & US Virgin Islands" : islands[0];
    return [{ id: yacht.id, name: yacht.name, image: yacht.image, area, start }];
  }).sort((a, b) => b.start.localeCompare(a.start) || a.name.localeCompare(b.name));

  return timeOfferStep(
    () => verifyPublishedCrews(candidates, limit),
    timings && ((ms) => { timings.crew.elapsedMs = ms; }),
  );
}

const getCachedCrewedPageOffers = unstable_cache(
  (today: string) => loadCrewedSpecialOffers(6, today),
  ["charters-crewed-page-special-offers"],
  { revalidate: 300 },
);

export function getCrewedSpecialOffers(limit = 6) {
  const today = islandDate.format(new Date());
  return limit === 6 ? getCachedCrewedPageOffers(today) : loadCrewedSpecialOffers(limit, today);
}

export function getHomepageCrewedSpecialOffers() {
  return logHomepageOfferTimings(() => getCrewedSpecialOffers(3));
}
