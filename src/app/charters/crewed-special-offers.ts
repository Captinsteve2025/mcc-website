import { unstable_cache } from "next/cache";
import { cyaFetch } from "@/lib/cya";
import { homepageOfferTimings, logHomepageOfferTimings, timeOfferStep } from "@/lib/homepage-offer-timings";
import { candidateFromCatalogue, fetchFullCatalogue } from "@/lib/similar-yachts";
import { collectPublishedCrews, excludesCrewedCharter, isCaribbeanCruisingArea } from "./featured-yachts";
import { recentSpecialOfferCards } from "./recent-special-offers";

const islandDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Tortola", year: "numeric", month: "2-digit", day: "2-digit",
});
const brokerTerms = /\b(?:commissions?|broker[\s-]+(?:only|comms)|agents?[\s-]+only|fam(?:iliari[sz]ation)?[\s-]+trip)\b/i;
const adminTestTitle = /^\s*(?:this is a )?test from admin[.!]?\s*$/i;

type SpecialOfferCard = { id: string; name: string; image: string | null; area: string; snapshot?: true };

class IncompleteCrewedOffers extends Error {
  constructor(readonly confirmed: SpecialOfferCard[]) {
    super("Could not verify all yacht crews for special offers.");
  }
}

function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function compareOfferStarts(a: string, b: string, today: string) {
  const aUpcoming = a > today;
  const bUpcoming = b > today;
  if (aUpcoming !== bUpcoming) return aUpcoming ? 1 : -1;
  return aUpcoming ? a.localeCompare(b) : b.localeCompare(a);
}

function relevantOfferYachtIds(specials: unknown[], today: string) {
  const nextYear = Number(today.slice(0, 4)) + 1;
  const monthAndDay = today.slice(4);
  const horizon = `${nextYear}${monthAndDay === "-02-29" ? "-02-28" : monthAndDay}`;
  const offerStarts = new Map<string, string>();
  for (const value of specials) {
    if (!value || typeof value !== "object") continue;
    const { yachtId, specialTitle, specialDetails, start_date, end_date } = value as Record<string, unknown>;
    if (typeof yachtId !== "string" || !/^[a-f0-9]{24}$/i.test(yachtId)) continue;
    if (!isDate(start_date) || start_date > horizon) continue;
    const openEnded = end_date == null || (typeof end_date === "string" && end_date.trim() === "");
    if (!openEnded && (!isDate(end_date) || end_date < today || end_date < start_date)) continue;
    if (typeof specialTitle === "string" && adminTestTitle.test(specialTitle)) continue;
    const text = [specialTitle, specialDetails].filter(value => typeof value === "string").join(" ");
    if (!text.trim() || brokerTerms.test(text)) continue;
    const id = yachtId.toLowerCase();
    const previous = offerStarts.get(id);
    if (!previous || compareOfferStarts(start_date, previous, today) < 0) offerStarts.set(id, start_date);
  }
  return offerStarts;
}

async function loadCrewedSpecialOffers(today: string, limit?: number) {
  const timings = homepageOfferTimings.getStore();
  const response = await timeOfferStep(
    () => cyaFetch<{ specials?: unknown[] }>("/specials", { revalidate: 300, signal: AbortSignal.timeout(3_000) }),
    timings && ((ms) => { timings.specials.elapsedMs = ms; }),
  );
  if (!Array.isArray(response?.specials)) throw new Error("CYA did not return a specials list.");
  const offers = relevantOfferYachtIds(response.specials, today);
  if (timings) {
    timings.specials.received = response.specials.length;
    timings.specials.eligibleYachts = offers.size;
  }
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

    // CYA supplies cruising areas on the yacht rather than the special.
    const areas = yacht.regions.filter(isCaribbeanCruisingArea);
    if (areas.length === 0) return [];
    return [{ id: yacht.id, name: yacht.name, image: yacht.image, area: areas.join(", "), start }];
  }).sort((a, b) => compareOfferStarts(a.start, b.start, today) || a.name.localeCompare(b.name));

  const { confirmed, crewCheckFailed } = await timeOfferStep(
    () => collectPublishedCrews(candidates, limit),
    timings && ((ms) => { timings.crew.elapsedMs = ms; }),
  );
  // Never cache an interrupted verification as the complete list. On a
  // cold read the caller can still show the individually verified offers.
  if (crewCheckFailed) throw new IncompleteCrewedOffers(confirmed);
  return confirmed;
}

const getCachedCrewedPageOffers = unstable_cache(
  (today: string) => loadCrewedSpecialOffers(today),
  ["charters-crewed-page-special-offers-v2", process.env.CYA_API_BASE ?? ""],
  { revalidate: 300 },
);

export async function getCrewedSpecialOffers(limit?: number): Promise<SpecialOfferCard[]> {
  const today = islandDate.format(new Date());
  try {
    const offers = await (limit === undefined ? getCachedCrewedPageOffers(today) : loadCrewedSpecialOffers(today, limit));
    return offers.length ? offers : recentSpecialOfferCards(limit);
  } catch (error) {
    if (error instanceof IncompleteCrewedOffers && error.confirmed.length) return error.confirmed;
    const recent = recentSpecialOfferCards(limit);
    if (recent.length) return recent;
    throw error;
  }
}

export function getHomepageCrewedSpecialOffers() {
  return logHomepageOfferTimings(() => getCrewedSpecialOffers(3));
}
