import { readSpecialsList } from "@/lib/parse-cya-specials";
import { NextResponse, type NextRequest } from "next/server";
import { excludesCrewedCharter, isCaribbeanCruisingArea } from "@/app/charters/featured-yachts";
import { cyaFetch, getOperatingAreas, getYachtDetail, yachtSeasonAreaNames } from "@/lib/cya";
import { candidateFromCatalogue, extractAreaNames, fetchFullCatalogue, refreshSpecialsCatalogue } from "@/lib/similar-yachts";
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

function loadSpecials() {
  const signal = AbortSignal.timeout(9000);
  return readSpecialsList(async () => {
    const result = await cyaFetch<{ specials?: unknown }>("/specials", { revalidate: 0, signal });
    return result?.specials;
  });
}

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

async function listSpecials(fresh: boolean) {
  const today = islandDate.format(new Date());
  const { rows, counts } = await loadSpecials();
  const report = `CYA sent ${counts.received} records. ${rows.length} readable. ${counts.invalidYacht} invalid yacht IDs, ${counts.missingText} missing offer text, ${counts.malformed} malformed records.`;
  const specials = rows.filter(({ start, end, title, details }) =>
    isDate(start) && end !== null && (!end || (isDate(end) && end >= today && end >= start))
    && !adminTestTitle.test(title) && !brokerTerms.test(`${title} ${details}`),
  );
  const catalogueAreas = new Set<string>();
  if (!specials.length) {
    const message = !counts.received
      ? "The CYA specials feed returned an empty list twice. Availability is unconfirmed. Your saved offers are unchanged."
      : !rows.length ? report : report + " None passed the date and content checks.";
    return { offers: [], areas: [], message };
  }

  const ids = new Set(specials.map(offer => offer.yachtId));
  const catalogue = await (fresh ? refreshSpecialsCatalogue() : fetchFullCatalogue());
  let matched = 0;
  const yachts = new Map(catalogue.flatMap(record => {
    for (const area of extractAreaNames(record.seasonAreas)) {
      if (isCaribbeanCruisingArea(area)) catalogueAreas.add(area);
    }
    if (typeof record.id !== "string" || !ids.has(record.id.toLowerCase())) return [];
    matched++;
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
  console.info("[admin-cya-specials]", { fresh, rows: rows.length, eligible: specials.length,
    catalogue: catalogue.length, matched, listed: listed.length });
  listed.sort((a, b) => {
    if (a.timing !== b.timing) return a.timing === "active" ? -1 : 1;
    const byDate = a.timing === "active" ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start);
    return byDate || a.yachtName.localeCompare(b.yachtName);
  });
  return { offers: listed, areas: [...catalogueAreas], message: listed.length ? report : matched
    ? "No matched yachts qualified for Caribbean or Bahamas crewed specials."
    : "CYA specials could not be matched to the yacht catalogue. Refresh to retry." };
}

export async function GET(request: NextRequest) {
  if (!(await getSpecialOffersDatabase())) {
    return NextResponse.json({ error: "Staff access is required." }, { status: 403, headers: noStore });
  }

  const yacht = request.nextUrl.searchParams.get("yacht");
  if (yacht === null) {
    try {
      const result = await listSpecials(request.nextUrl.searchParams.get("refresh") === "1");
      if (!request.nextUrl.searchParams.has("includeAreas")) {
        return NextResponse.json(result.offers, { headers: noStore });
      }
      if (!result.areas.length) {
        const operating = await getOperatingAreas().catch(() => []);
        result.areas = operating.map(area => area.name).filter(isCaribbeanCruisingArea);
      }
      return NextResponse.json(result, { headers: noStore });
    } catch {
      console.warn("[admin-cya-specials] List request failed");
      return NextResponse.json({ error: "CYA specials could not be loaded." }, { status: 503, headers: noStore });
    }
  }

  const id = getSpecialOfferYachtId(yacht);
  if (!id) return NextResponse.json({ error: "Enter a valid MCC yacht link or CYA ID." }, { status: 400, headers: noStore });

  const [detail, specials] = await Promise.allSettled([
    getYachtDetail(id, AbortSignal.timeout(4500)),
    loadSpecials(),
  ]);

  const record = detail.status === "fulfilled" ? detail.value : null;
  const name = str(record?.yachtName);
  const image = record ? collectGallery(record).find(item => item.src.startsWith("https://"))?.src : undefined;
  const rows = specials.status === "fulfilled" && specials.value.rows.length ? specials.value.rows : null;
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
