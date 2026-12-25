import { unstable_cache } from "next/cache";
import { getYachtDetail, searchYachts, withRecommendationPriority } from "@/lib/cya";
import { hiddenYachtIds, rememberVisibility } from "@/lib/cya-visibility";
import { canonicalUrl } from "@/lib/seo";
import { CYA_YACHT_ID } from "@/lib/yacht-social";

export const dynamic = "force-dynamic";

// Match the public catalogue's page size and cache keys.
const pageSize = 200;
const maxPages = 30;

async function publishedIds(ids: Set<string>) {
  const hidden = await hiddenYachtIds();
  const candidates = [...ids].filter(id => hidden.has(id)).sort();
  // Two low-priority checks per hourly build, never one request per yacht.
  // A transient failure or missing flag cannot restore a withdrawn yacht.
  const start = Math.floor(Date.now() / 3_600_000) * 2;
  const signal = AbortSignal.timeout(3500);
  for (let i = 0; i < Math.min(2, candidates.length); i++) {
    const id = candidates[(start + i) % candidates.length];
    try {
      const yacht = await withRecommendationPriority(() => getYachtDetail(id, signal));
      if (yacht.viewyacht_show === true && (yacht.id === id || yacht._id === id)) {
        hidden.delete(id);
        await rememberVisibility(id, true);
      }
    } catch {
      // Leave this ID out until an authoritative detail read succeeds.
    }
  }
  const published = [...ids].filter(id => !hidden.has(id)).sort();
  if (!published.length) throw new Error("No public CYA listings");
  return published;
}

const catalogueIds = unstable_cache(async () => {
  const signal = AbortSignal.timeout(20_000);
  const ids = new Set<string>();
  const seen = new Set<string>();
  const hiddenInFeed = new Set<string>();
  let total: number | undefined;
  let read = 0;

  for (let page = 1; page <= maxPages; page++) {
    const data = await searchYachts({ page, limit: pageSize, searchTerm: "", filters: {} }, signal);
    if (!Array.isArray(data.yachts) || typeof data.totalYachts !== "number" ||
        !Number.isSafeInteger(data.totalYachts) || data.totalYachts < 1 ||
        (total !== undefined && total !== data.totalYachts)) {
      throw new Error("CYA returned an incomplete catalogue snapshot");
    }
    total = data.totalYachts;
    const previousCount = seen.size;
    for (const yacht of data.yachts) {
      if (typeof yacht?.id !== "string" || !CYA_YACHT_ID.test(yacht.id)) continue;
      const id = yacht.id.toLowerCase();
      seen.add(id);
      if (yacht.viewyacht_show === false) {
        hiddenInFeed.add(id);
        ids.delete(id);
      } else if (!hiddenInFeed.has(id) && typeof yacht.yachtName === "string" && yacht.yachtName.trim()) {
        ids.add(id);
      }
    }
    read += data.yachts.length;
    if (read === total && ids.size > 0) return publishedIds(ids);
    if (read > total || previousCount === seen.size) break;
  }
  throw new Error("CYA catalogue pagination did not complete");
}, ["mcc-yacht-sitemap-v2", process.env.CYA_API_BASE ?? ""], { revalidate: 3600 });

export async function GET() {
  try {
    const ids = await catalogueIds();
    const entries = ids.map(id => `<url><loc>${canonicalUrl(`/charter-yachts/${id}`)}</loc></url>`).join("\n");
    const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;

    return new Response(body, {
      headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, s-maxage=3600, stale-if-error=86400" },
    });
  } catch {
    return new Response("Yacht sitemap temporarily unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "300" },
    });
  }
}
