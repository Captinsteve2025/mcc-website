import { AsyncLocalStorage } from "node:async_hooks";

function fetchTimings() {
  return {
    memoryHits: 0,
    queuedAttempts: 0,
    queueTotalMs: 0,
    queueMaxMs: 0,
    fetchAttempts: 0,
    fetchTotalMs: 0,
    fetchMaxMs: 0,
    retryDelayMs: 0,
  };
}

function createTimings() {
  return {
    specials: { elapsedMs: 0, received: null as number | null, eligibleYachts: null as number | null },
    catalogue: { elapsedMs: 0, reused: false, pageMs: [] as number[] },
    crew: { elapsedMs: 0, sharedChecks: 0, batches: [] as { checks: number; elapsedMs: number }[] },
    requests: {
      specials: fetchTimings(),
      catalogue: fetchTimings(),
      crew: fetchTimings(),
    },
  };
}

export type OfferFetchTimings = ReturnType<typeof fetchTimings>;

export const homepageOfferTimings = new AsyncLocalStorage<ReturnType<typeof createTimings>>();
const scopedCyaTimings = new AsyncLocalStorage<OfferFetchTimings>();

export function measureCyaRequests<T>(work: () => Promise<T>, record: (timings: OfferFetchTimings) => void) {
  const timings = fetchTimings();
  return scopedCyaTimings.run(timings, async () => {
    try {
      return await work();
    } finally {
      record(timings);
    }
  });
}

export function getOfferFetchTimings(path: string): OfferFetchTimings | undefined {
  const scoped = scopedCyaTimings.getStore();
  if (scoped) return scoped;
  const requests = homepageOfferTimings.getStore()?.requests;
  if (!requests) return;
  if (path === "/specials") return requests.specials;
  if (path === "/yachts_search") return requests.catalogue;
  if (path.startsWith("/yachts_get/")) return requests.crew;
}

export function elapsedMs(startedAt: number) {
  return Math.round(performance.now() - startedAt);
}

export async function timeOfferStep<T>(work: () => Promise<T>, record?: (ms: number) => void) {
  if (!record) return work();
  const startedAt = performance.now();
  try {
    return await work();
  } finally {
    record(elapsedMs(startedAt));
  }
}

export async function logHomepageOfferTimings<T>(load: () => Promise<T[]>) {
  const timings = createTimings();
  const startedAt = performance.now();
  let cards: number | null = null;
  try {
    const offers = await homepageOfferTimings.run(timings, load);
    cards = offers.length;
    return offers;
  } finally {
    // Vercel attaches the invocation's request ID to this log.
    console.info(`[homepage-special-offers] ${JSON.stringify({ elapsedMs: elapsedMs(startedAt), cards, ...timings })}`);
  }
}
