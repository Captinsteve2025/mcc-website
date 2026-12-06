import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Ruler, Search, Users } from "lucide-react";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { candidateFromCatalogue, fetchFullCatalogue, lengthToFeet } from "@/lib/similar-yachts";

const caribbeanArea = /\b(?:caribbean|bahamas|virgin islands|antigua|grenadines|st\.? (?:martin|maarten))\b/i;

async function getSampleYachts() {
  const catalogue = await fetchFullCatalogue();
  return catalogue.flatMap((record) => {
    const yacht = candidateFromCatalogue(record);
    if (!yacht || yacht.lengthFt === null) return [];

    // Compare in the source unit so a yacht measuring exactly 30.48 m
    // remains at the 100-foot boundary despite rounded conversion factors.
    const inFeet = lengthToFeet(1, record.units) === 1;
    const length = Number(record.length);
    const area = yacht.regions.find((region) => caribbeanArea.test(region));
    if (!area || length <= (inFeet ? 100 : 30.48)) return [];

    return [{
      id: yacht.id,
      name: yacht.name,
      image: yacht.image,
      guests: yacht.guests,
      area,
      lengthLabel: `${length} ${inFeet ? "ft" : "m"}`,
      lengthFt: yacht.lengthFt,
    }];
  }).sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)) || b.lengthFt - a.lengthFt)
    .slice(0, 3);
}

async function LuxuryYachtListings() {
  const yachts = await getSampleYachts().catch(() => null);

  if (yachts === null) {
    return <p className="text-center text-[#061625]/75">Featured listings are temporarily unavailable. You can still open Yacht Search below.</p>;
  }

  if (yachts.length === 0) {
    return <p className="text-center text-[#061625]/75">No yachts over 100 feet are listed here right now. Use Yacht Search to browse the current fleet.</p>;
  }

  return (
    <ul aria-label="Featured yacht listings" className="grid gap-5 md:grid-cols-3">
      {yachts.map((yacht) => (
        <li key={yacht.id} className="group overflow-hidden rounded-2xl border border-[#061625]/10 bg-white shadow-sm">
          <Link href={`/charter-yachts/${yacht.id}`} className="block h-full rounded-2xl focus-visible:outline-offset-[-4px]">
            <div className="aspect-[4/3] overflow-hidden bg-[#061625]/10">
              {yacht.image ? (
                <YachtPhoto src={yacht.image} alt="" />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#061625]/70">Photo not available</div>
              )}
            </div>
            <div className="p-5">
              <h3 className="break-words font-display text-2xl italic group-hover:underline">{yacht.name}</h3>
              <p className="mt-2 break-words text-sm text-[#061625]/75">{yacht.area}</p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#061625]/80">
                <span className="inline-flex items-center gap-2"><Ruler aria-hidden="true" className="size-4" />{yacht.lengthLabel}</span>
                {yacht.guests !== null && (
                  <span className="inline-flex items-center gap-2"><Users aria-hidden="true" className="size-4" />{yacht.guests} guests</span>
                )}
              </div>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
                View yacht <ArrowRight aria-hidden="true" className="size-4" />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function LuxuryYachtSelection() {
  return (
    <section aria-labelledby="featured-luxury-yachts" className="py-14 md:py-20">
      <div className="container mx-auto px-5 md:px-8">
        <h2 id="featured-luxury-yachts" className="mb-8 text-center font-display text-3xl font-normal italic md:text-4xl">
          Featured yachts over 100 feet
        </h2>
        <Suspense fallback={<p className="text-center text-[#061625]/75">Loading featured yachts…</p>}>
          <LuxuryYachtListings />
        </Suspense>
        <div className="text-center">
          <Link
            href="/charter-yachts"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#EE9739] px-6 py-3 font-semibold text-[#061625] transition-colors hover:bg-[#EA6F33]"
          >
            <Search aria-hidden="true" className="size-4" /> Yacht Search
          </Link>
        </div>
      </div>
    </section>
  );
}
