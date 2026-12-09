import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { FleetCarousel } from "./FleetCarousel";
import { getHomepageFleet } from "./homepage-fleet";

type FleetCard = Omit<Awaited<ReturnType<typeof getHomepageFleet>>[number], "rate"> & { rate?: string };

const dedicatedDetails: Record<string, string> = {
  "6a02975bce6b8709506dffee": "/managed-yachts/aquanimity",
  "6ad1205f98bf0985e90c6763": "/managed-yachts/atlas",
};

// Public MCC homepage roster and brochure images verified December 8, 2026.
const fleetSnapshot: FleetCard[] = [
  { id: "6a02975bce6b8709506dffee", name: "AQUANIMITY", length: "48.23 ft", guests: 8, cabins: 4, image: "https://cya.sfo3.cdn.digitaloceanspaces.com/yachts/6a02975bce6b8709506dffee/brochure1_20260520145003_fc01b3f8.jpg" },
  { id: "6ad1205f98bf0985e90c6763", name: "ATLAS", length: "54 ft", guests: 8, cabins: 4, image: "https://cya.sfo3.cdn.digitaloceanspaces.com/yachts/6ad1205f98bf0985e90c6763/1792756778_6adb4c2a08d12_6ad1205f98bf0985e90c6763_main_image.jpg" },
  { id: "6a873c1014a03f6e63589afd", name: "ATHENA", length: "50 ft", guests: 10, cabins: 5, image: "https://cya.sfo3.cdn.digitaloceanspaces.com/yachts/6a873c1014a03f6e63589afd/1796669695_6b1700ff8ced6_6a873c1014a03f6e63589afd_main_image.jpg" },
  { id: "6af35196bf0715879cfe009e", name: "ESCAPADE", length: "51 ft", guests: 8, cabins: 4, image: "https://cya.sfo3.cdn.digitaloceanspaces.com/yachts/6af35196bf0715879cfe009e/1794332317_6af3569d79519_6af35196bf0715879cfe009e_main_image.jpg" },
];

function FleetSection({ yachts }: { yachts: FleetCard[] }) {
  return (
    <section aria-labelledby="featured-yachts-heading" className="bg-[#F8F7F4] py-16 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 px-4 text-center md:mb-10">
          <h2 id="featured-yachts-heading" className="font-display text-3xl font-normal italic text-[#061625] md:text-4xl lg:text-5xl">
            Best Crewed Charter Yachts in the Virgin Islands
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
                    <YachtPhoto src={yacht.image} alt={`${yacht.name} yacht`} />
                    <span className="absolute left-3 top-3 rounded-full bg-[#061625] px-3 py-1 text-xs font-medium text-white">
                      MCC Managed
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <h3 className="break-words font-display text-xl font-normal italic lg:text-2xl">{yacht.name}</h3>
                    <p className="mt-2 text-sm text-[#061625]/75">{yacht.length} · {yacht.guests} guests · {yacht.cabins} cabins</p>
                    {yacht.rate && <p className="mb-4 mt-3 text-sm font-semibold">From {yacht.rate}</p>}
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

export function ManagedFleetFallback() {
  return <FleetSection yachts={fleetSnapshot} />;
}

export async function ManagedFleetSection() {
  const signal = AbortSignal.timeout(2_500);
  const yachts = await getHomepageFleet(signal);
  return <FleetSection yachts={signal.aborted ? fleetSnapshot : yachts} />;
}
