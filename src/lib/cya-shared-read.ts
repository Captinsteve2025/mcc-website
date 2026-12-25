import { unstable_cache } from "next/cache";

// A catalogue card, an Advisor result and an open yacht can need the same
// record. The first caller's shorter deadline must not cancel another reader.
type Flight = { controller: AbortController; readers: number; result: Promise<unknown> };
const pending = new Map<string, Flight>();
// Next bypasses nested unstable_cache calls (e.g. inside featured crew
// verification). Keep a bounded working set for those callers as well.
// Keep the original expiry on cache hits. A bucket boundary can otherwise
// evict a brochure seconds after a crew check and charge a second CYA slot.
const lifetime = 300_000;
const recent = new Map<string, { value: unknown; expiresAt: number; detailId?: string; source?: string }>();
const maxEntries = 80;

// A brochure already fetched for another guest can be compared without
// asking CYA for a catalogue or using another slot. Never extend its expiry.
export function recentYachtDetails() {
  const now = Date.now();
  const details = new Map<string, Record<string, unknown>>();
  for (const entry of recent.values()) {
    if (entry.detailId && entry.source === process.env.CYA_API_BASE && entry.expiresAt > now) {
      details.set(entry.detailId, entry.value as Record<string, unknown>);
    }
  }
  return details;
}

// Only optional work can yield. A primary reader which joined that work
// must be able to take over with its own priority and remaining deadline.
export class RecommendationDeferred extends Error {}

async function follow<T>(flight: Flight, signal?: AbortSignal): Promise<T> {
  flight.readers++;
  let abort: (() => void) | undefined;
  try {
    if (!signal) return await flight.result as T;
    const cancelled = new Promise<never>((_, reject) => {
      abort = () => reject(signal.reason);
      signal.addEventListener("abort", abort, { once: true });
    });
    return await Promise.race([flight.result, cancelled]) as T;
  } finally {
    if (abort) signal?.removeEventListener("abort", abort);
    if (--flight.readers === 0) flight.controller.abort();
  }
}

// Read through the data cache *before* admission to the CYA rate window.
// Bound freshness even when Next would normally return stale data while
// revalidating. Only successful reads are cached. No user or session data.
export function sharedCyaRead<T>(
  operation: "detail" | "calendar" | "catalogue",
  key: string,
  signal: AbortSignal | undefined,
  load: (signal: AbortSignal) => Promise<T>,
  optional = false,
): Promise<T> {
  if (signal?.aborted) return Promise.reject(signal.reason);
  const offset = operation === "catalogue" ? 0 : parseInt(key.slice(-6), 16) || 0;
  const now = Date.now();
  const bucket = Math.floor((now + offset % lifetime) / lifetime);
  const parts = ["mcc-cya-read-v3", process.env.CYA_API_BASE ?? "", operation, key];
  const id = JSON.stringify(parts);
  const hit = recent.get(id);
  if (hit && hit.expiresAt > now) return Promise.resolve(hit.value as T);
  if (hit) recent.delete(id);
  const current = pending.get(id);
  if (current && !current.controller.signal.aborted) {
    return follow<T>(current, signal).catch(error => {
      if (optional || !(error instanceof RecommendationDeferred)) throw error;
      return sharedCyaRead(operation, key, signal, load);
    });
  }

  const controller = new AbortController();
  const cached = unstable_cache(async () => {
    controller.signal.throwIfAborted();
    const value = await load(controller.signal);
    controller.signal.throwIfAborted();
    return { value, expiresAt: Date.now() + lifetime };
  }, [...parts, String(bucket)], { revalidate: lifetime / 1000 });
  const result = cached().then(entry => {
    controller.signal.throwIfAborted();
    if (recent.size >= maxEntries) recent.delete(recent.keys().next().value!);
    recent.set(id, operation === "detail"
      ? { ...entry, detailId: key, source: process.env.CYA_API_BASE }
      : entry);
    return entry.value;
  }).finally(() => {
    if (pending.get(id)?.controller === controller) pending.delete(id);
  });
  const flight = { result, controller, readers: 0 };
  pending.set(id, flight);
  return follow<T>(flight, signal);
}
