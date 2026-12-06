import Link from "next/link";
import { ArrowRight, BedDouble, Users } from "lucide-react";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { DESTINATION_AREA_MAPPING, searchYachts, yachtSeasonAreaNames } from "@/lib/cya";
import { candidateFromCatalogue, type YachtCandidate } from "@/lib/similar-yachts";

const bviAreas = new Set([
  "british virgin islands",
  "caribbean virgin islands (bvi)",
  "caribbean virgin islands (us/bvi)",
]);

const featuredLimit = 3;
const catamaranTypes = ["catamaran", "power cat", "powercat"];
const catamaranClasses = new Set(["catamaran", "sailing-catamaran", "power-catamaran"]);
type FeaturedYacht = YachtCandidate & { image: string };

async function loadFeaturedYachts(yachtTypes?: string[]): Promise<FeaturedYacht[]> {
  const { areaIds } = DESTINATION_AREA_MAPPING["british-virgin-islands"];
  const { yachts } = await searchYachts({
    page: 1,
    limit: yachtTypes ? 20 : 10,
    searchTerm: "",
    filters: {
      location_areas: areaIds.map(String),
      ...(yachtTypes && { yachtTypes }),
    },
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
  });
}

export async function BviFeaturedYachtCards() {
  const [generalListings, catamaranListings] = await Promise.all([
    loadFeaturedYachts().catch(() => null),
    loadFeaturedYachts(catamaranTypes).catch(() => null),
  ]);
  const yachts = generalListings?.slice(0, featuredLimit) ?? [];
  const featuredIds = new Set(yachts.map(({ id }) => id.toLowerCase()));
  const catamarans = catamaranListings
    ?.filter(({ class: yachtClass, id }) => yachtClass && catamaranClasses.has(yachtClass) && !featuredIds.has(id.toLowerCase()))
    .slice(0, featuredLimit) ?? [];

  return (
    <>
      {yachts.length ? (
        <YachtCardList yachts={yachts} label="Featured BVI yacht listings" />
      ) : (
        <p className="mb-10 text-center text-[#061625]/75">
          {generalListings === null
            ? "Featured listings are temporarily unavailable. You can still browse the BVI catalogue below."
            : "Browse the BVI catalogue for more charter options."}
        </p>
      )}
      <section aria-labelledby="featured-bvi-catamarans" className="mb-10">
        <h3 id="featured-bvi-catamarans" className="mb-6 text-center font-display text-2xl font-normal italic md:text-3xl">
          Featured BVI Charter Catamarans
        </h3>
        {catamarans.length ? (
          <YachtCardList yachts={catamarans} label="Featured BVI catamaran listings" heading="h4" />
        ) : (
          <p className="text-center text-[#061625]/75">
            {catamaranListings === null
              ? "Featured catamaran listings are temporarily unavailable."
              : "Browse the BVI catalogue below for more charter options."}
          </p>
        )}
      </section>
    </>
  );
}

function YachtCardList({
  yachts,
  label,
  heading: Heading = "h3",
}: {
  yachts: FeaturedYacht[];
  label: string;
  heading?: "h3" | "h4";
}) {
  return (
    <ul aria-label={label} className="mx-auto mb-10 grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 md:gap-8 lg:grid-cols-3">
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
              <Heading className="break-words font-display text-2xl italic group-hover:underline">{name}</Heading>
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
