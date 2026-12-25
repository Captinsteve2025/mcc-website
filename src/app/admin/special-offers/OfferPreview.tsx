import { Tag } from "lucide-react";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { getSpecialOfferYachtId, type SpecialOfferFields } from "@/lib/special-offers";
import { formatSpecialOfferDate, specialOfferTerms } from "@/lib/special-offer-display";
import { cleanText } from "@/lib/yacht-detail";

export function OfferPreview({ offer }: { offer: SpecialOfferFields }) {
  const yachtId = getSpecialOfferYachtId(offer.yacht_id);
  const name = cleanText(offer.yacht_name);
  const headline = cleanText(offer.headline);
  const badge = cleanText(offer.badge);
  const terms = specialOfferTerms(offer.terms);
  return (
    <article className="mx-auto max-w-md overflow-hidden rounded-2xl border border-[#061625]/10 bg-white text-sm shadow-sm [overflow-wrap:anywhere]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#061625]/10">
        {offer.image_url ? <YachtPhoto key={offer.image_url} src={offer.image_url} alt="" /> : (
          <div className="flex h-full items-center justify-center text-[#061625]/70">Photo not available</div>
        )}
        {badge && <span className="absolute left-4 top-4 inline-flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-full bg-[#EE9739] px-3 py-1.5 font-semibold">
          <Tag aria-hidden="true" className="size-4 shrink-0" />{badge}
        </span>}
      </div>
      <div className="space-y-2 p-5">
        <h3 className="font-display text-2xl italic">{name}</h3>
        {headline && <p className="font-semibold">{headline}</p>}
        {offer.booking_deadline && <p>Book by {formatSpecialOfferDate(offer.booking_deadline)}</p>}
        {(offer.travel_start || offer.travel_end) && <p>Travel
          {offer.travel_start && ` from ${formatSpecialOfferDate(offer.travel_start)}`}
          {offer.travel_end && ` through ${formatSpecialOfferDate(offer.travel_end)}`}
        </p>}
        {terms && terms !== headline && <p className="whitespace-pre-line">{terms}</p>}
        {offer.cruising_area && <p className="text-[#061625]/75">{cleanText(offer.cruising_area)}</p>}
        {yachtId && <a href={`/charter-yachts/${yachtId}`} target="_blank" rel="noreferrer" className="inline-block underline">View yacht page</a>}
      </div>
    </article>
  );
}
