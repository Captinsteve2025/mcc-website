import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { managedYachtPreviews } from "@/lib/managed-yacht-previews";
import { FleetCarousel } from "./FleetCarousel";
import { getHomepageFleet } from "./homepage-fleet";

const dedicatedDetails: Record<string, string> = {
  "6a02975bce6b8709506dffee": "/managed-yachts/aquanimity",
  "6ad1205f98bf0985e90c6763": "/managed-yachts/atlas",
};

async function FleetRate({ yachtId, fleet }: { yachtId: string; fleet: ReturnType<typeof getHomepageFleet> }) {
  const rate = (await fleet).find(yacht => yacht.id === yachtId)?.rate;
  return rate ? <>From {rate}</> : null;
}

export function ManagedFleetSection() {
  const fleet = getHomepageFleet(AbortSignal.timeout(2_500));
  const yachts = managedYachtPreviews;
  return (
    <section aria-labelledby="featured-yachts-heading" className="bg-[#F8F7F4] py-16 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 px-4 text-center md:mb-10">
          <h2 id="featured-yachts-heading" className="font-display text-3xl font-normal italic text-[#061625] md:text-4xl lg:text-5xl">
            Best BVI crewed charters
          </h2>
          <div aria-hidden="true" className="mx-auto mt-5 h-px w-16 bg-[#EE9739]" />
        </div>

        {yachts.length > 0 && (
          <FleetCarousel count={yachts.length}>
            {yachts.map((yacht) => (
              <li key={yacht.id} className="min-w-0 snap-start">
                <a
                  href={dedicatedDetails[yacht.id] ?? `/charter-yachts/${yacht.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-xl bg-white text-[#061625] shadow-sm transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9739] focus-visible:ring-offset-2"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#061625]/10 motion-reduce:[&_img]:transition-none motion-reduce:[&_img]:transform-none">
                    <YachtPhoto src={yacht.image} alt={`${yacht.name} yacht`} frame={{ width: 400, height: 300 }} />
                    <span className="absolute left-3 top-3 rounded-full bg-[#061625] px-3 py-1 text-xs font-medium text-white">
                      MCC Managed
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <h3 className="break-words font-display text-xl font-normal italic lg:text-2xl">{yacht.name}</h3>
                    <p className="mt-2 text-sm text-[#061625]/75">{yacht.length} · {yacht.guests} guests · {yacht.cabins} cabins</p>
                    <p className="mb-4 mt-3 min-h-5 text-sm font-semibold">
                      <Suspense fallback={null}><FleetRate yachtId={yacht.id} fleet={fleet} /></Suspense>
                    </p>
                    <span className="mt-auto flex items-center gap-2 text-sm font-medium group-hover:underline">
                      View Yacht <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </span>
                  </div>
                </a>
              </li>
            ))}
          </FleetCarousel>
        )}

        <div className="mt-6 px-4 text-center">
          <Button asChild variant="outline" size="lg" className="rounded-full">
            <Link href="/managed-yachts">View All Managed Yachts <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
