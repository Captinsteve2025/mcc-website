import Link from "next/link";
import { ArrowRight, BedDouble, Users } from "lucide-react";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { DESTINATION_AREA_MAPPING, searchYachts, yachtSeasonAreaNames } from "@/lib/cya";
import { candidateFromCatalogue } from "@/lib/similar-yachts";
import { money } from "@/lib/yacht-pricing";

async function loadFeaturedYachts() {
  const { areaIds } = DESTINATION_AREA_MAPPING["st-martin"];
  const { yachts } = await searchYachts({
    page: 1,
    limit: 20,
    searchTerm: "",
    filters: { location_areas: areaIds.map(String) },
  });
  if (!Array.isArray(yachts)) throw new Error("CYA did not return yacht listings.");

  const seen = new Set<string>();
  return yachts.flatMap((record) => {
    // CYA can return records outside the requested region.
    if (!record || record.viewyacht_show === false ||
      !yachtSeasonAreaNames(record).some((area) => area.trim().toLowerCase() === "caribbean leewards")) return [];
    const yacht = candidateFromCatalogue(record);
    if (!yacht?.image || seen.has(yacht.id.toLowerCase())) return [];
    seen.add(yacht.id.toLowerCase());
    return [{ ...yacht, image: yacht.image }];
  }).slice(0, 3);
}

export async function StMartinFeaturedYachts() {
  const yachts = await loadFeaturedYachts().catch(() => null);
  if (!yachts?.length) {
    return (
      <p className="mb-10 text-center text-[#061625]/75">
        {yachts === null
          ? "Featured yacht listings are temporarily unavailable. Browse the charter catalogue below."
          : "Browse the charter catalogue below for more options in the Caribbean Leewards."}
      </p>
    );
  }

  return (
    <ul aria-label="Featured Caribbean Leewards yacht listings" className="mx-auto mb-10 grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 md:gap-8 lg:grid-cols-3">
      {yachts.map(({ id, name, image, rawType, guests, cabins, minPrice, minPriceUsd, currency }) => {
        const rate = minPrice !== null && currency ? money(minPrice, currency) : minPriceUsd !== null ? money(minPriceUsd, "USD") : null;
        return (
          <li key={id} className="min-w-0 overflow-hidden rounded-2xl bg-white shadow-sm">
            <Link
              href={`/charter-yachts/${id}?destination=st-martin`}
              prefetch={false}
              className="group block h-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#D85F2D]"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#061625]/10">
                <YachtPhoto src={image} alt={`${name} yacht`} />
              </div>
              <div className="p-6 text-[#061625]">
                <h3 className="break-words font-display text-2xl italic group-hover:underline">{name}</h3>
                {rawType && <p className="mt-2 break-words text-sm capitalize text-[#061625]/75">{rawType}</p>}
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#061625]/80">
                  {guests !== null && <span className="inline-flex items-center gap-2"><Users className="size-4" aria-hidden="true" />{guests} guests</span>}
                  {cabins !== null && <span className="inline-flex items-center gap-2"><BedDouble className="size-4" aria-hidden="true" />{cabins} {cabins === 1 ? "cabin" : "cabins"}</span>}
                </div>
                {rate && <p className="mt-4 text-sm">From {rate} <span className="text-[#061625]/70">· indicative</span></p>}
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
                  View Yacht <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
