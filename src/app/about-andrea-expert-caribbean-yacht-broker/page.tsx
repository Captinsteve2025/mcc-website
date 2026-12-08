import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { proposalPath } from "@/lib/charter-enquiry-fields";

const site = "https://www.mycaribbeancharters.com";
const canonicalPath = "/about-andrea-expert-caribbean-yacht-broker/";
const canonical = site + canonicalPath.slice(0, -1);
const title = "About My Caribbean Charters | Caribbean Yacht Charter Experts";
const description =
  "Meet My Caribbean Charters and learn about our BVI-based yacht charter expertise, professional industry experience and personalized approach to planning private charters.";
const ownersPhoto = "/images/mcc-owners-steve-andrea.webp";
const ownersCaption = "Owners Steve Varrow & Andrea González";
const enquiryHref = `${proposalPath}?${new URLSearchParams({ origin: canonicalPath })}#enquire`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: {
    title,
    description,
    url: canonical,
    type: "website",
    siteName: "My Caribbean Charters",
    images: [{ url: site + ownersPhoto, width: 1920, height: 2560, alt: ownersCaption }],
  },
};

export default function AboutMccPage() {
  return (
    <>
      <Header compact />
      <article className="bg-white text-[#061625]">
        <section className="bg-[#061625] text-white">
          <div className="container mx-auto grid max-w-6xl gap-9 px-5 pb-12 pt-28 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:items-center md:gap-10 md:pb-16 md:pt-32 lg:gap-20">
            <div>
              <h1 className="text-balance font-display text-4xl font-normal italic sm:text-5xl lg:text-6xl">
                About My Caribbean Charters
              </h1>
              <p className="mt-5 max-w-xl leading-relaxed text-white/90 sm:text-lg">
                We’re Steve Varrow and Andrea González, former yacht crew and owners of My Caribbean Charters.
                From our base in the British Virgin Islands, we help guests find the right yacht, crew and
                itinerary for a private charter in the Caribbean or Bahamas.
              </p>
              <Button asChild className="mt-7 h-auto min-h-12 max-w-full whitespace-normal rounded-full px-6 py-3 text-[#061625]">
                <Link href={enquiryHref}>Request a yacht proposal <ArrowRight aria-hidden="true" /></Link>
              </Button>
            </div>

            <figure className="w-full max-w-sm md:justify-self-end lg:max-w-md">
              <Image
                src={ownersPhoto}
                alt="Steve Varrow and Andrea González together"
                width={1920}
                height={2560}
                priority
                sizes="(min-width: 1024px) 448px, (min-width: 768px) 384px, (min-width: 424px) 384px, calc(100vw - 40px)"
                className="h-auto w-full rounded-2xl"
              />
              <figcaption className="mt-3 text-sm text-white/85">{ownersCaption}</figcaption>
            </figure>
          </div>
        </section>

        <section
          aria-labelledby="meet-your-brokers"
          className="container mx-auto max-w-6xl px-5 py-12 sm:px-6 md:py-16"
        >
          <h2 id="meet-your-brokers" className="font-display text-3xl font-normal italic md:text-4xl">
            Meet your charter brokers
          </h2>
          <div className="mt-7 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-[#061625]/15 bg-[#F8F7F4] p-6 sm:p-8">
              <h3 className="font-display text-2xl font-normal italic sm:text-3xl">Andrea González</h3>
              <p className="mt-4 leading-relaxed text-[#061625]/85">
                Andrea has lived and worked in the BVI for more than two decades and ran a local diving business
                for 14 years. She holds a Yacht Brokerage Certificate from the Maritime Training Academy and is a
                licensed powerboat captain. She helps guests compare crewed and bareboat charters and brings
                first-hand knowledge of the islands’ dive sites and anchorages.
              </p>
            </div>

            <div className="rounded-2xl border border-[#061625]/15 bg-[#F8F7F4] p-6 sm:p-8">
              <h3 className="font-display text-2xl font-normal italic sm:text-3xl">Steve Varrow</h3>
              <p className="mt-4 leading-relaxed text-[#061625]/85">
                Steve is an RYA Yachtmaster and sailing instructor who has skippered charter and private yachts
                in the Caribbean and Bahamas. His experience teaching sailing, running charters and delivering
                yachts helps him advise on boat layouts, charter styles and itineraries for different levels
                of sailing experience.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="broker-services" className="bg-[#F8F7F4]">
          <div className="container mx-auto grid max-w-6xl gap-7 px-5 py-12 sm:px-6 md:grid-cols-[0.8fr_1.2fr] md:gap-12 md:py-16">
            <h2 id="broker-services" className="font-display text-3xl font-normal italic md:text-4xl">
              How a charter broker helps
            </h2>
            <div className="space-y-4 leading-relaxed text-[#061625]/85">
              <p>
                Tell us your dates, group size, preferred islands and budget. We’ll shortlist yachts,
                check availability and explain what each quote covers, from meals and water toys to expenses
                that may be billed separately. We can also help you review the booking steps and coordinate
                with the operator before you board.
              </p>
              <p>
                <strong className="text-[#061625]">Who pays the broker?</strong> The yacht owner or operator
                typically pays the broker commission as part of the charter arrangement. MCC’s brokerage
                advice carries no separate fee for guests. Your quote and charter agreement set out the
                costs for your trip.
              </p>
              <div className="flex flex-wrap gap-x-6 gap-y-3 pt-2">
                <Link href="/booking-process" className="font-semibold text-[#061625] underline underline-offset-4">
                  How to book a yacht charter
                </Link>
                <Link href="/reviews" className="font-semibold text-[#061625] underline underline-offset-4">
                  Read guest reviews
                </Link>
              </div>
            </div>
          </div>
        </section>
      </article>
      <Footer />
    </>
  );
}
