import Link from "next/link";
import { FavouriteHeart } from "@/components/concierge/FavouriteControls";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { aquanimity, atlas } from "@/lib/managed-yachts";
import { mccFleetRegister } from "@/lib/mcc-fleet-register";
import { FleetLinkLabel } from "./FleetLinkLabel";
import { publishedManagedYachtPhoto } from "./published-photos";

const dedicatedDetails = new Map<string, { href: string; image?: string }>([
  [aquanimity.name.toUpperCase(), { href: `/managed-yachts/${aquanimity.slug}`, image: aquanimity.heroImage }],
  [atlas.name, { href: `/managed-yachts/${atlas.slug}` }],
]);

export const managedFleet = mccFleetRegister.filter(({ management }) => management === "full-management").map(entry => {
  const dedicated = dedicatedDetails.get(entry.name);
  return {
    ...entry,
    href: dedicated?.href ?? `/charter-yachts/${entry.cyaId}`,
    image: dedicated?.image ?? publishedManagedYachtPhoto(entry.cyaId),
  };
});

export type FleetYacht = (typeof managedFleet)[number];

export function FleetCards({ yachts }: { yachts: FleetYacht[] }) {
  if (yachts.length === 0) {
    return <p className="text-[#061625]/75">Fleet listings are temporarily unavailable.</p>;
  }

  return (
    <ul role="list" aria-label="MCC full-management fleet" className="grid gap-6 md:grid-cols-2">
      {yachts.map(({ cyaId, name, builder, href, image }) => (
        <li key={cyaId} className="relative min-w-0">
          <FavouriteHeart id={cyaId} name={name} overlay />
          <Link href={href} prefetch={false} className="group block h-full overflow-hidden rounded-2xl bg-white shadow-sm transition-shadow hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D85F2D]">
            <div className="aspect-[4/3] overflow-hidden bg-[#061625]/10 motion-reduce:[&_img]:transition-none">
              {image ? <YachtPhoto key={image} src={image} alt={`${name} yacht`} /> : (
                <div className="flex h-full items-center justify-center text-sm text-[#061625]/70">Photo not available</div>
              )}
            </div>
            <div className="p-6 text-[#061625]">
              <h2 className="break-words font-display text-2xl italic">{name}</h2>
              <p className="mt-2 text-[#061625]/75">{builder}</p>
              <FleetLinkLabel yachtName={name} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
