import Link from "next/link";
import { YachtFavourites } from "@/components/concierge/FavouriteControls";
import { advisorFixtureMode } from "@/lib/concierge/preview";
import { holdNotice } from "@/lib/concierge/favourites";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { managedYachtPreviews } from "@/lib/managed-yacht-previews";

export function ManagedYachtPreview({ id, name, pending = false }: { id: string; name?: string; pending?: boolean }) {
  const yacht = managedYachtPreviews.find(entry => entry.id === id);
  if (pending && !yacht) {
    return <p role="status" className="container mx-auto px-4 py-20 text-[#061625]">Opening yacht details…</p>;
  }

  return (
    <main className="container mx-auto max-w-4xl px-4 py-16 text-[#061625]">
      <h1 className="font-display text-4xl italic">{yacht?.name ?? name ?? "Charter yacht"}</h1>
      {yacht && (
        <p className="mt-3">{yacht.length} · {yacht.guests} guests · {yacht.cabins} cabins</p>
      )}
      <p className="my-4" role="status">
        {pending ? "Loading live yacht details…" : "Live rates and availability are temporarily unavailable."}
      </p>
      {!pending && yacht && <div className="mb-5">
        <YachtFavourites id={id} name={yacht.name} />
        {advisorFixtureMode() && <p className="mt-4 text-sm"><strong>Preview only. Courtesy holds are disabled.</strong> {holdNotice}</p>}
      </div>}
      <Link id="enquire" href="/request-my-yacht-proposal#enquire" className="mb-6 inline-flex min-h-11 items-center rounded-full bg-[#EE9739] px-5 font-semibold">
        Request a charter proposal
      </Link>
      {yacht && (
        <div className="aspect-[16/9] overflow-hidden rounded-xl bg-[#061625]/10">
          <YachtPhoto src={yacht.image} alt={`${yacht.name} yacht`} />
        </div>
      )}
    </main>
  );
}
