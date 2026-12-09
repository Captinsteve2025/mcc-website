import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { proposalPath } from "@/lib/charter-enquiry-fields";
import { getCrewedSpecialOffers, getHomepageCrewedSpecialOffers } from "./crewed-special-offers";
import { recentSpecialOfferCards } from "./recent-special-offers";

const offersHeadingId = "crewed-special-offers";

function OfferCards({ yachts, linkPhotos = false }: {
  yachts: Awaited<ReturnType<typeof getCrewedSpecialOffers>>;
  linkPhotos?: boolean;
}) {
  return (
    <>
      {yachts[0]?.snapshot && (
        <p className="mb-5 text-center text-sm text-[#061625]/75">Recent offers. Ask us to confirm availability.</p>
      )}
      <ul aria-label="Crewed yacht special offers" className="grid gap-5 md:grid-cols-3">
        {yachts.map((yacht) => {
          const href = `/charter-yachts/${yacht.id}`;
          const photo = yacht.image ? <YachtPhoto src={yacht.image} alt="" /> : (
            <div className="flex h-full items-center justify-center text-sm text-[#061625]/70">Photo not available</div>
          );

          return (
            <li key={yacht.id} className="overflow-hidden rounded-2xl border border-[#061625]/10 bg-white shadow-sm">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#061625]/10">
                {linkPhotos ? (
                  <Link
                    href={href}
                    prefetch={false}
                    aria-label={`View ${yacht.name}`}
                    className="group absolute inset-0 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#D85F2D]"
                  >
                    {photo}
                  </Link>
                ) : photo}
                <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-[#EE9739] px-3 py-1.5 text-sm font-semibold text-[#061625]">
                  <Tag aria-hidden="true" className="size-4" /> Special Offer
                </span>
              </div>
              <div className="p-5">
                <h3 className="break-words font-display text-2xl italic">
                  <Link href={href} prefetch={false} className="hover:underline">{yacht.name}</Link>
                </h3>
                <p className="mt-2 break-words text-sm text-[#061625]/75">{yacht.area}</p>
                <Link
                  href={`${href}#enquire`}
                  prefetch={false}
                  aria-label={`Ask about the special offer on ${yacht.name}`}
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline"
                >
                  Ask about this offer <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function OffersSection({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby={offersHeadingId} className="bg-[#F8F7F4] py-14 md:py-20">
      <div className="container mx-auto px-5 md:px-8">
        <h2 id={offersHeadingId} className="mb-8 scroll-mt-24 text-center font-display text-3xl font-normal italic md:text-4xl">
          Caribbean Special Offers
        </h2>
        {children}
      </div>
    </section>
  );
}

async function CrewedOffers() {
  const yachts = await getCrewedSpecialOffers().catch(() => null);
  if (yachts?.length) return <OfferCards yachts={yachts} />;

  return (
    <div className="text-center">
      <p className="text-[#061625]/75">
        {yachts ? "There are no special offers listed for the Caribbean or Bahamas." : "Special offers are temporarily unavailable."}
      </p>
      <Button asChild variant="outline" className="mt-5 min-h-12 rounded-full">
        <Link href={`${proposalPath}#enquire`}>
          Ask about upcoming offers <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </div>
  );
}

function HomepageOfferCards({ yachts }: { yachts: Awaited<ReturnType<typeof getCrewedSpecialOffers>> }) {
  return (
    <OffersSection>
      <OfferCards yachts={yachts} linkPhotos />
      <div className="mt-8 text-center">
        <Button asChild variant="outline" className="min-h-12 rounded-full">
          <Link href={`/charters/crewed#${offersHeadingId}`}>
            View all special offers <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </OffersSection>
  );
}

async function HomepageOffers() {
  const yachts = await getHomepageCrewedSpecialOffers().catch(() => null);
  return yachts?.length ? <HomepageOfferCards yachts={yachts} /> : null;
}

export function CrewedSpecialOffers({ homepage = false }: { homepage?: boolean }) {
  const recent = recentSpecialOfferCards(homepage ? 3 : undefined);
  if (homepage) {
    return (
      <Suspense fallback={recent.length ? <HomepageOfferCards yachts={recent} /> : null}>
        <HomepageOffers />
      </Suspense>
    );
  }

  return (
    <OffersSection>
      <Suspense fallback={recent.length ? <OfferCards yachts={recent} /> : (
        <p role="status" className="text-center text-[#061625]/75">Loading special offers…</p>
      )}>
        <CrewedOffers />
      </Suspense>
    </OffersSection>
  );
}
