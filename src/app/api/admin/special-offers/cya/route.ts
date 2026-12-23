import { NextResponse, type NextRequest } from "next/server";
import { excludesCrewedCharter, isCaribbeanCruisingArea } from "@/app/charters/featured-yachts";
import { cyaFetch, getYachtDetail, yachtSeasonAreaNames } from "@/lib/cya";
import { candidateFromCatalogue, fetchFullCatalogue } from "@/lib/similar-yachts";
import { collectGallery, str } from "@/lib/yacht-detail";
import { getSpecialOfferYachtId, type CyaListedSpecial, type CyaOfferSource } from "@/lib/special-offers";
import { getSpecialOffersDatabase } from "@/lib/special-offers-server";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "private, no-store" };
const islandDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Tortola", year: "numeric", month: "2-digit", day: "2-digit",
});
const brokerTerms = /\b(?:commissions?|broker[\s-]+(?:only|comms)|agents?[\s-]+only|fam(?:iliari[sz]ation)?[\s-]+trip)\b/i;
const adminTestTitle = /^\s*(?:this is a )?test from admin[.!]?\s*$/i;

async function loadSpecials(fresh = false) {
  const result = await cyaFetch<{ specials?: unknown[] }>("/specials", {
    revalidate: fresh ? 0 : 300,
    signal: AbortSignal.timeout(4500),
  });
  if (!Array.isArray(result?.specials)) throw new Error("CYA did not return a specials list.");
  return result.specials.flatMap(value => {
    if (!value || typeof value !== "object") return [];
    const { yachtId, specialId, specialTitle, specialDetails, start_date, end_date } = value as Record<string, unknown>;
    if (typeof yachtId !== "string" || !/^[a-f0-9]{24}$/i.test(yachtId)) return [];
    const title = str(specialTitle) ?? "";
    const details = str(specialDetails) ?? "";
    if (!title && !details) return [];
    const end = typeof end_date === "string" ? end_date.trim() : end_date == null ? "" : null;
    return [{
      yachtId: yachtId.toLowerCase(), id: str(specialId), title, details,
      start: str(start_date) ?? "", end,
    }];
  });
}

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

async function listSpecials(fresh: boolean): Promise<CyaListedSpecial[]> {
  const today = islandDate.format(new Date());
  const specials = (await loadSpecials(fresh)).filter(({ start, end, title, details }) =>
    isDate(start) && end !== null && (!end || (isDate(end) && end >= today && end >= start))
    && !adminTestTitle.test(title) && !brokerTerms.test(`${title} ${details}`),
  );
  if (!specials.length) return [];

  const ids = new Set(specials.map(offer => offer.yachtId));
  const yachts = new Map((await fetchFullCatalogue()).flatMap(record => {
    if (typeof record.id !== "string" || !ids.has(record.id.toLowerCase())) return [];
    if (record.viewyacht_show === false || excludesCrewedCharter(record)) return [];
    const yacht = candidateFromCatalogue(record);
    const areas = yacht?.regions.filter(isCaribbeanCruisingArea);
    return yacht && areas?.length ? [[yacht.id.toLowerCase(), { ...yacht, areas }] as const] : [];
  }));

  const seen = new Set<string>();
  const listed = specials.flatMap((offer): CyaListedSpecial[] => {
    const yacht = yachts.get(offer.yachtId);
    if (!yacht) return [];
    const key = JSON.stringify([offer.yachtId, offer.id ?? [offer.title, offer.start, offer.end, offer.details]]);
    if (seen.has(key)) return [];
    seen.add(key);
    return [{
      ...offer,
      end: offer.end ?? "",
      yachtName: yacht.name,
      areas: yacht.areas,
      image: yacht.image,
      timing: offer.start > today ? "upcoming" : "active",
    }];
  });
  return listed.sort((a, b) => {
    if (a.timing !== b.timing) return a.timing === "active" ? -1 : 1;
    const byDate = a.timing === "active" ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start);
    return byDate || a.yachtName.localeCompare(b.yachtName);
  });
}

export async function GET(request: NextRequest) {
  if (!(await getSpecialOffersDatabase())) {
    return NextResponse.json({ error: "Staff access is required." }, { status: 403, headers: noStore });
  }

  const yacht = request.nextUrl.searchParams.get("yacht");
  if (yacht === null) {
    try {
      return NextResponse.json(await listSpecials(request.nextUrl.searchParams.get("refresh") === "1"), { headers: noStore });
    } catch {
      return NextResponse.json({ error: "CYA specials could not be loaded." }, { status: 503, headers: noStore });
    }
  }

  const id = getSpecialOfferYachtId(yacht);
  if (!id) return NextResponse.json({ error: "Enter a valid MCC yacht link or CYA ID." }, { status: 400, headers: noStore });

  const [detail, specials] = await Promise.allSettled([
    getYachtDetail(id, AbortSignal.timeout(4500)),
    loadSpecials(true),
  ]);

  const record = detail.status === "fulfilled" ? detail.value : null;
  const name = str(record?.yachtName);
  const image = record ? collectGallery(record).find(item => item.src.startsWith("https://"))?.src : undefined;
  const rows = specials.status === "fulfilled" ? specials.value : null;
  const offers = (rows ?? []).filter(offer => offer.yachtId === id).map(({ id, title, details, start, end }) =>
    ({ id, title, details, start, end: end ?? "" }),
  );
  const result: CyaOfferSource = {
    yacht: record && name ? { name, area: yachtSeasonAreaNames(record).join(", "), image: image ?? null } : null,
    offers,
    feedAvailable: rows !== null,
  };
  return NextResponse.json(result, { headers: noStore });
}
