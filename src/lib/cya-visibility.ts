import { getCache } from "@vercel/functions";

// Confirmed by matching CYA detail IDs with viewyacht_show=false on 2026-12-25.
// Search omitted the flag even with a visibility filter. This initial snapshot
// protects cold regions. A verified republication can override every entry.
const withdrawn = new Set([
  "69f33f1cb5a1600bf78586da",
  "69f383b73c03330912dce85b",
  "69f383b73c03330912dce85c",
  "69f383b83c03330912dce85d",
  "69f83ab18ae166becdd09df7",
  "69f83ab18ae166becdd09df8",
  "69f83ab18ae166becdd09df9",
  "69f83ab28ae166becdd09dfa",
  "69f83ab28ae166becdd09dfb",
  "69f83ab38ae166becdd09dfd",
  "69f83ab48ae166becdd09dfe",
  "69f83ab48ae166becdd09dff",
  "69f83ab58ae166becdd09e00",
  "69f83ab68ae166becdd09e03",
  "69f83ab78ae166becdd09e05",
  "69f83ab88ae166becdd09e06",
  "69f83ab88ae166becdd09e07",
  "69f83ab88ae166becdd09e08",
  "69f83ab98ae166becdd09e0b",
  "6a028330ce6b8709506dffa3",
  "6a029174ce6b8709506dffda",
  "6a038217ce6b8709506e00ad",
  "6a0764abce6b8709506e020c",
  "6a7b553a9452e9d885637b8a",
  "6aa618233d75be50cdbbf71e",
]);

const idPattern = /^[a-f0-9]{24}$/;
const shard = (id: string) => id.slice(-1);
const writes = new Map<string, Promise<void>>();
const cacheKey = (suffix: string) => `mcc-cya-visibility-v1:${process.env.CYA_API_BASE}:${suffix}`;

// Store just changes from the initial snapshot. Sharding keeps the hourly
// sitemap to 16 small lookups regardless of catalogue size.
async function overrides(suffix: string) {
  const value = await getCache().get(cacheKey(suffix));
  return new Set(Array.isArray(value) ? value.filter((id): id is string =>
    typeof id === "string" && idPattern.test(id) && shard(id) === suffix) : []);
}

export function rememberVisibility(id: string, visible: boolean) {
  if (!idPattern.test(id)) return;
  const suffix = shard(id);
  const write = (writes.get(suffix) ?? Promise.resolve()).then(async () => {
    const changes = await overrides(suffix);
    const initiallyVisible = !withdrawn.has(id);
    const changed = visible !== initiallyVisible;
    if (changes.has(id) === changed) return;
    if (changed) changes.add(id);
    else changes.delete(id);
    await getCache().set(cacheKey(suffix), [...changes], { ttl: 30 * 86400, name: "Yacht visibility" });
  }).catch(() => {
    // A cache outage must not turn a valid detail page into an upstream error.
    console.warn("[cya-visibility] Could not persist publication change");
  }).finally(() => {
    if (writes.get(suffix) === write) writes.delete(suffix);
  });
  writes.set(suffix, write);
  return write;
}

export async function hiddenYachtIds() {
  const hidden = new Set(withdrawn);
  const updates = await Promise.all(Array.from("0123456789abcdef", suffix =>
    overrides(suffix).catch(() => new Set<string>())));
  for (const ids of updates) {
    for (const id of ids) {
      if (withdrawn.has(id)) hidden.delete(id);
      else hidden.add(id);
    }
  }
  return hidden;
}
