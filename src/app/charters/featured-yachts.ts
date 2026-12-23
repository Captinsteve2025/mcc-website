import { unstable_cache } from "next/cache";
import { CyaApiError, getYachtDetail, withCrewCheckPriority, type Yacht } from "../../lib/cya";
import { homepageOfferTimings, timeOfferStep } from "../../lib/homepage-offer-timings";
import { candidateFromCatalogue, fetchFullCatalogue, lengthToFeet } from "../../lib/similar-yachts";
import { parseCrew } from "../../lib/yacht-detail";

export const featuredYachtSections = {
  luxury: { vessel: "yachts", minimumFeet: 100, count: 3 },
  crewed: { vessel: "catamarans", minimumFeet: 50, count: 6 },
} as const;

export type FeaturedCharterStyle = keyof typeof featuredYachtSections;

const caribbeanArea = /\b(?:caribbean|bahamas|virgin islands|antigua|grenadines|st\.? (?:martin|maarten))\b/i;
const nonCrewedTerms = /\b(?:bare[\s_-]*boat|(?:captain|skipper)[\s_-]*only)\b/i;

export function isCaribbeanCruisingArea(area: string) {
  return caribbeanArea.test(area) || /\bbelize\b/i.test(area);
}

export function excludesCrewedCharter(record: Yacht) {
  return [record.charter_type, record.pricing_basis].some(
    (value) => typeof value === "string" && nonCrewedTerms.test(value),
  );
}

function hasPublishedCharterCrew(detail: Yacht) {
  const crew = parseCrew(detail);
  return detail.viewyacht_show !== false && crew.length >= 2 &&
    crew.some(({ role }) => /\bcaptain\b/i.test(role)) &&
    crew.some(({ role }) => /\bchef\b/i.test(role));
}

export function selectFeaturedCandidates(catalogue: Yacht[], style: FeaturedCharterStyle) {
  const { minimumFeet } = featuredYachtSections[style];

  return catalogue.flatMap((record) => {
    const yacht = candidateFromCatalogue(record);
    if (!yacht || yacht.lengthFt === null) return [];
    if (style === "crewed" && (
      !yacht.class?.endsWith("catamaran") || excludesCrewedCharter(record)
    )) return [];

    // Compare in the source unit to keep exact metre equivalents at the boundary
    // despite the rounded conversion factor used to sort lengths.
    const inFeet = lengthToFeet(1, record.units) === 1;
    const length = Number(record.length);
    const area = yacht.regions.find((region) => caribbeanArea.test(region));
    if (!area || length <= (inFeet ? minimumFeet : minimumFeet * 0.3048)) return [];

    return [{
      id: yacht.id,
      name: yacht.name,
      image: yacht.image,
      guests: yacht.guests,
      area,
      lengthLabel: `${length} ${inFeet ? "ft" : "m"}`,
      lengthFt: yacht.lengthFt,
    }];
  }).sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)) || b.lengthFt - a.lengthFt);
}

const pendingCrewChecks = new Map<string, Promise<boolean>>();

async function readPublishedCrew(id: string) {
  try {
    return hasPublishedCharterCrew(await getYachtDetail(id));
  } catch (error) {
    // Only retry a transient
    // transport failure, once, through the same background rate gate.
    const transient = (error instanceof TypeError && error.message === "fetch failed") ||
      (error instanceof CyaApiError && [502, 504].includes(error.status) && !error.retryAfterSeconds);
    if (!transient) throw error;
    return hasPublishedCharterCrew(await getYachtDetail(id));
  }
}

function checkPublishedCrew(id: string, featured: boolean): Promise<boolean> {
  const pending = pendingCrewChecks.get(id);
  if (pending) {
    const timings = homepageOfferTimings.getStore()?.crew;
    if (timings) timings.sharedChecks++;
    return pending;
  }

  const read = featured ? withCrewCheckPriority(() => readPublishedCrew(id)) : readPublishedCrew(id);
  const result = read.finally(() => {
    pendingCrewChecks.delete(id);
  });
  pendingCrewChecks.set(id, result);
  return result;
}

async function collectPublishedCrews<T extends { id: string }>(candidates: T[], count?: number) {
  // Featured sections need only a shortlist. Full listings verify every match.
  const shortlisted = count === undefined ? candidates : candidates.slice(0, 12);
  const target = count ?? shortlisted.length;
  const confirmed: T[] = [];
  if (target <= 0) return { confirmed, crewCheckFailed: false };

  const batchSize = count === undefined ? 6 : Math.min(target, 3);
  const timings = homepageOfferTimings.getStore()?.crew;
  let crewCheckFailed = false;
  for (let i = 0; i < shortlisted.length && confirmed.length < target;) {
    const batch = shortlisted.slice(i, i + Math.min(batchSize, target - confirmed.length));
    i += batch.length;
    const results = await timeOfferStep(
      () => Promise.allSettled(batch.map(async (yacht) => await checkPublishedCrew(yacht.id, count !== undefined) ? yacht : null)),
      timings && ((ms) => { timings.batches.push({ checks: batch.length, elapsedMs: ms }); }),
    );
    for (const result of results) {
      if (result.status === "rejected") {
        const error = result.reason;
        crewCheckFailed = true;
        if (error instanceof CyaApiError && (error.status === 429 || error.code === "queue_capacity")) {
          // Finish processing this batch but avoid adding more load.
          i = shortlisted.length;
        }
      } else if (result.value) confirmed.push(result.value);
    }
  }

  return { confirmed: confirmed.slice(0, target), crewCheckFailed };
}

export async function verifyPublishedCrews<T extends { id: string }>(candidates: T[], count?: number) {
  const { confirmed, crewCheckFailed } = await collectPublishedCrews(candidates, count);
  if (confirmed.length === 0 && crewCheckFailed) throw new Error("Could not verify yacht crews.");
  return confirmed;
}

class IncompleteFeaturedYachts extends Error {
  constructor(readonly confirmed: ReturnType<typeof selectFeaturedCandidates>) {
    super("Could not complete the featured yacht crew checks.");
  }
}

const getCachedCrewedYachts = unstable_cache(async () => {
  const candidates = selectFeaturedCandidates(await fetchFullCatalogue(), "crewed");
  const count = featuredYachtSections.crewed.count;
  const { confirmed, crewCheckFailed } = await collectPublishedCrews(candidates, count);
  // A failed refresh preserves the previous verified list in the data cache.
  if (crewCheckFailed && confirmed.length < count) throw new IncompleteFeaturedYachts(confirmed);
  return confirmed;
}, ["charters-featured-crewed-yachts", process.env.CYA_API_BASE ?? ""], { revalidate: 300 });

export async function getFeaturedYachts(style: FeaturedCharterStyle) {
  if (style === "crewed") {
    try {
      return await getCachedCrewedYachts();
    } catch (error) {
      // On a cold cache, show the yachts that passed verification and retry on the next request.
      if (error instanceof IncompleteFeaturedYachts && error.confirmed.length > 0) return error.confirmed;
      throw error;
    }
  }
  const candidates = selectFeaturedCandidates(await fetchFullCatalogue(), style);
  return candidates.slice(0, featuredYachtSections[style].count);
}
