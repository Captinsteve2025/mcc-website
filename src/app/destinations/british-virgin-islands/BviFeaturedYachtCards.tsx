import Link from "next/link";
import { ArrowRight, BedDouble, Users } from "lucide-react";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { DESTINATION_AREA_MAPPING, searchYachts, yachtSeasonAreaNames } from "@/lib/cya";
import { candidateFromCatalogue } from "@/lib/similar-yachts";

const bviAreas = new Set([
  "british virgin islands",
  "caribbean virgin islands (bvi)",
  "caribbean virgin islands (us/bvi)",
]);

async function loadFeaturedYachts() {
  const { areaIds } = DESTINATION_AREA_MAPPING["british-virgin-islands"];
  const { yachts } = await searchYachts({
    page: 1,
    limit: 10,
    searchTerm: "",
    filters: { location_areas: areaIds.map(String) },
  });
  if (!Array.isArray(yachts)) throw new Error("CYA did not return yacht listings.");

  const seen = new Set<string>();
  return yachts.flatMap((record) => {
    // The filtered feed can include records whose published areas omit the BVI.
    if (!record || record.viewyacht_show === false ||
      !yachtSeasonAreaNames(record).some((area) => bviAreas.has(area.trim().toLowerCase()))) return [];

    const yacht = candidateFromCatalogue(record);
    if (!yacht?.image || seen.has(yacht.id.toLowerCase())) return [];
    seen.add(yacht.id.toLowerCase());
    return [{ ...yacht, image: yacht.image }];
  }).slice(0, 3);
}

export async function BviFeaturedYachtCards() {
  const yachts = await loadFeaturedYachts().catch(() => null);
  if (yachts === null) {
    return <p className="mb-10 text-center text-[#061625]/75">Featured listings are temporarily unavailable. You can still browse the BVI catalogue below.</p>;
  }
  if (yachts.length === 0) {
    return <p className="mb-10 text-center text-[#061625]/75">Browse the BVI catalogue for more charter options.</p>;
  }

  return (
    <ul aria-label="Featured BVI yacht listings" className="mx-auto mb-10 grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 md:gap-8 lg:grid-cols-3">
      {yachts.map(({ id, name, image, rawType, guests, cabins }) => (
        <li key={id} className="min-w-0 overflow-hidden rounded-2xl bg-white shadow-sm">
          <Link
            href={`/charter-yachts/${id}?destination=british-virgin-islands`}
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
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
                View Yacht <ArrowRight className="size-4" aria-hidden="true" />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
