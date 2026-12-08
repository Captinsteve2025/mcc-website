import Link from "next/link";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { getYachtDetail } from "@/lib/cya";
import { aquanimity, atlas } from "@/lib/managed-yachts";
import { mccFleetRegister } from "@/lib/mcc-fleet-register";
import { collectGallery, str } from "@/lib/yacht-detail";

const dedicatedDetails = new Map<string, { href: string; image?: string }>([
  [aquanimity.name.toUpperCase(), { href: `/managed-yachts/${aquanimity.slug}`, image: aquanimity.heroImage }],
  [atlas.name, { href: `/managed-yachts/${atlas.slug}` }],
]);
const cardClass = "block h-full overflow-hidden rounded-2xl bg-white shadow-sm";

async function loadManagedYacht(entry: (typeof mccFleetRegister)[number]) {
  const dedicated = dedicatedDetails.get(entry.name);
  const rosterCard = { ...entry, href: dedicated?.href, image: dedicated?.image };
  const detail = await getYachtDetail(entry.cyaId).catch(() => null);
  if (!detail) return rosterCard;

  const builder = str(detail.builder_name ?? detail.builder);
  if ((detail._id ?? detail.id) !== entry.cyaId || detail.viewyacht_show === false
    || str(detail.yachtName)?.toUpperCase() !== entry.name
    || builder?.toLowerCase() !== entry.builder.toLowerCase()) {
    return null;
  }

  return {
    ...rosterCard,
    href: dedicated?.href ?? `/charter-yachts/${entry.cyaId}`,
    image: collectGallery(detail).find(({ src }) => src.startsWith("https://"))?.src ?? rosterCard.image,
  };
}

export default async function ManagedYachtsPage() {
  const results = await Promise.all(
    mccFleetRegister.filter(({ management }) => management === "full-management").map(loadManagedYacht),
  );
  const yachts = results.filter(yacht => yacht !== null);

  if (yachts.length === 0) {
    return <p className="text-[#061625]/75">Fleet listings are temporarily unavailable.</p>;
  }

  return (
    <ul role="list" aria-label="MCC full-management fleet" className="grid gap-6 md:grid-cols-2">
      {yachts.map(({ cyaId, name, builder, href, image }) => {
        const card = (
          <>
            {image && (
              <div className="aspect-[4/3] overflow-hidden bg-[#061625]/10 motion-reduce:[&_img]:transition-none">
                <YachtPhoto src={image} alt={`${name} yacht`} />
              </div>
            )}
            <div className="p-6 text-[#061625]">
              <h2 className="break-words font-display text-2xl italic">{name}</h2>
              <p className="mt-2 text-[#061625]/75">{builder}</p>
              {href ? (
                <p className="mt-4 text-sm font-medium underline underline-offset-4">View {name}</p>
              ) : (
                <p className="mt-4 text-sm text-[#061625]/75">Listing details are temporarily unavailable.</p>
              )}
            </div>
          </>
        );

        return (
          <li key={cyaId} className="min-w-0">
            {href ? (
              <Link href={href} prefetch={false} className={`${cardClass} group transition-shadow hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D85F2D]`}>
                {card}
              </Link>
            ) : (
              <div className={cardClass}>{card}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
