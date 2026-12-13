import { unstable_cache } from "next/cache";
import { searchYachts } from "@/lib/cya";
import { canonicalUrl } from "@/lib/seo";
import { CYA_YACHT_ID } from "@/lib/yacht-social";

export const dynamic = "force-dynamic";

const pageSize = 100;
const maxPages = 30;

const catalogueIds = unstable_cache(async () => {
  const signal = AbortSignal.timeout(20_000);
  const ids = new Set<string>();
  const seen = new Set<string>();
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
      seen.add(yacht.id);
      if (typeof yacht.yachtName === "string" && yacht.yachtName.trim() && yacht.viewyacht_show !== false) {
        ids.add(yacht.id);
      }
    }
    read += data.yachts.length;
    if (read === total && ids.size > 0) return [...ids].sort();
    if (read > total || previousCount === seen.size) break;
  }
  throw new Error("CYA catalogue pagination did not complete");
}, ["mcc-yacht-sitemap-v1", process.env.CYA_API_BASE ?? ""], { revalidate: 3600 });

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
