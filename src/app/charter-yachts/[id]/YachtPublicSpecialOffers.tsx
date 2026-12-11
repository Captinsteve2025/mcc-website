import Link from "next/link";
import { Tag } from "lucide-react";
import {
  formatSpecialOfferDate, specialOfferAnchor, type PublicSpecialOffer,
} from "@/lib/public-special-offers";

export function YachtPublicSpecialOffers({ offers, enquiryHref = "#enquire" }: {
  offers: PublicSpecialOffer[];
  enquiryHref?: string;
}) {
  if (!offers.length) return null;
  return (
    <section id="yacht-special-offers" aria-labelledby="yacht-special-offers-heading" className="scroll-mt-32">
      <h2 id="yacht-special-offers-heading" className="mb-4 font-display text-3xl font-normal italic text-[#061625]">
        Special offers
      </h2>
      <div className="space-y-4">
        {offers.map(offer => {
          const anchor = specialOfferAnchor(offer);
          return (
            <article id={anchor} key={offer.id} aria-labelledby={`${anchor}-title`}
              className="scroll-mt-32 rounded-2xl border border-[#061625]/10 bg-white p-5 text-[#061625] sm:p-6 [overflow-wrap:anywhere]">
              <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#EE9739] px-3 py-1.5 text-sm font-semibold">
                <Tag className="size-4 shrink-0" aria-hidden="true" /> {offer.badge}
              </span>
              <h3 id={`${anchor}-title`} className="mt-3 font-display text-2xl italic">{offer.headline}</h3>
              <p className="mt-2 text-sm font-medium">
                Book by <time dateTime={offer.booking_deadline}>{formatSpecialOfferDate(offer.booking_deadline)}</time>
              </p>
              {(offer.travel_start || offer.travel_end) && (
                <p className="mt-1 text-sm text-[#061625]/80">
                  {offer.travel_start ? "Travel from " : "Travel through "}
                  {offer.travel_start && <time dateTime={offer.travel_start}>{formatSpecialOfferDate(offer.travel_start)}</time>}
                  {offer.travel_start && offer.travel_end && " through "}
                  {offer.travel_end && <time dateTime={offer.travel_end}>{formatSpecialOfferDate(offer.travel_end)}</time>}
                </p>
              )}
              {offer.terms !== offer.headline && (
                <p className="mt-3 whitespace-pre-line leading-relaxed text-[#061625]/80">{offer.terms}</p>
              )}
              <Link href={enquiryHref} prefetch={false}
                className="mt-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-[#D85F2D]">
                Ask about this offer
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
