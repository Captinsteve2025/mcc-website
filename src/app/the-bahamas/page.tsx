import type { Metadata } from "next";
import { Anchor, ArrowRight, ChevronDown, MapPin, Sailboat, Waves } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header";
import { CharterConcierge } from "@/components/concierge/CharterConcierge";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { proposalPath } from "@/lib/charter-enquiry-fields";

const canonical = "https://www.mycaribbeancharters.com/the-bahamas/";
const title = "Bahamas Yacht Charter | Luxury Crewed & Private Yachts";
const description =
  "Plan a private Bahamas yacht charter with My Caribbean Charters. Discover Nassau, Palm Cay, the Exumas and the Abacos, and browse Bahamas charter yachts.";
const heroImage = "/images/bahamas-exumas.webp";
const heroAlt = "Aerial view of the Exuma Cays, Bahamas";
const fleetHref = "/charter-yachts?destination=bahamas";
const proposalHref = `${proposalPath}?destination=bahamas`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "My Caribbean Charters",
    url: canonical,
    title,
    description,
    images: [{ url: new URL(heroImage, canonical).href, width: 1568, height: 980, alt: heroAlt }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: new URL(heroImage, canonical).href, alt: heroAlt }],
  },
};

const cruisingAreas = [
  {
    icon: MapPin,
    title: "Nassau & Paradise Island",
    description: "Fly into Lynden Pindling International Airport (NAS). Spend time in Nassau or on Paradise Island before boarding, then meet your crew at the marina specified in your charter proposal.",
  },
  {
    icon: Anchor,
    title: "Palm Cay Marina",
    description: "On the southeast side of New Providence, Palm Cay is a possible boarding point for an Exumas charter. Ask MCC to confirm where your yacht will meet you before arranging flights or transfers.",
  },
  {
    icon: Waves,
    title: "The Exumas",
    description: "Explore the mangroves at Shroud Cay, snorkel near Staniel Cay or visit the protected waters of the Exuma Cays Land & Sea Park. The swimming pigs are on nearby Big Major Cay.",
  },
  {
    icon: Sailboat,
    title: "The Abacos",
    description: "Sail the Sea of Abaco between harbour towns and smaller cays. Marsh Harbour is a gateway to the island chain, and Hope Town on Elbow Cay is known for its lighthouse.",
  },
];

const itinerary = [
  {
    days: "Days 1–2",
    title: "Nassau & Highbourne Cay",
    description: "Embark in the Nassau area and head toward the northern Exumas. Spend time around Highbourne Cay with a swim or snorkel if conditions allow.",
  },
  {
    days: "Days 3–4",
    title: "Staniel Cay & Shroud Cay",
    description: "Explore the waters around Staniel Cay and Big Major Cay, then take time for the mangrove creeks of Shroud Cay.",
  },
  {
    days: "Days 5–7",
    title: "The cays & Warderick Wells",
    description: "Let the crew pick anchorages for beach time and snorkeling, with a possible stop at Warderick Wells in the Exuma Cays Land & Sea Park.",
  },
  {
    days: "Day 8",
    title: "Disembarkation",
    description: "Leave the yacht at the agreed marina. Confirm the disembarkation point and timing before booking onward travel.",
  },
];

const questions = [
  {
    title: "When should I plan a Bahamas yacht charter?",
    answer: "The cooler winter and spring months are a popular time to sail. Atlantic hurricane season runs from June through November. Ask MCC about conditions for your dates and how the crew can adapt the route if the weather changes.",
  },
  {
    title: "Can I visit the Exumas and the Abacos on the same charter?",
    answer: "They are distinct cruising areas. Start with the island chain you most want to visit and ask MCC what your yacht can comfortably cover in the time you have. A different starting marina may suit your plans better.",
  },
  {
    title: "What should I confirm before booking flights?",
    answer: "Confirm the boarding and disembarkation marinas, the charter start and finish times and any transfer arrangements. Yacht relocation and minimum stays can affect which routes and dates are available.",
  },
];

const heading = "font-display text-3xl font-normal italic md:text-4xl";
const darkFocus = "focus-visible:ring-offset-[#061625]";
const heroSecondary =
  "rounded-full border border-white/50 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20 hover:text-white";

export default function BahamasYachtCharterPage() {
  return (
    <>
      <Header />
      <article className="text-[#061625]">
        <section className="relative isolate flex min-h-[min(40rem,90svh)] items-end bg-[#061625] text-white">
          <Image
            src={heroImage}
            alt={heroAlt}
            fill
            sizes="100vw"
            priority
            className="-z-20 object-cover object-[58%_center]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061625] via-[#061625]/85 to-[#061625]/10"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 -z-10 h-36 bg-gradient-to-b from-[#061625]/85 to-transparent"
          />
          <div className="mx-auto w-full max-w-7xl px-4 pb-12 pt-36 sm:px-8 sm:pb-16 lg:px-12">
            <p className="mb-4 text-sm font-medium uppercase tracking-[0.24em] text-[#EE9739]">
              Private crewed charters
            </p>
            <h1 className="font-display text-4xl font-normal italic md:text-5xl lg:text-6xl">
              Bahamas Yacht Charter
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 md:text-lg">
              Set out from Nassau for the clear waters of the Exumas, or spend a week sailing between the
              harbour towns of the Abacos. We’ll help you find the right yacht and route for your group.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className={`rounded-full px-6 text-[#061625] ${darkFocus}`}>
                <a href={fleetHref}>
                  Browse Bahamas yachts <ArrowRight aria-hidden="true" />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className={`px-6 ${heroSecondary} ${darkFocus}`}>
                <a href={proposalHref}>Request a yacht proposal</a>
              </Button>
              <CharterConcierge destination="bahamas" />
            </div>
          </div>
        </section>

        <section aria-labelledby="cruising-areas" className="bg-[#F8F7F4] px-4 py-14 sm:px-8 md:py-20 lg:px-12">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <h2 id="cruising-areas" className={heading}>Where to charter in the Bahamas</h2>
              <p className="mt-4 leading-relaxed text-[#061625]/80">
                Start by choosing the islands you want to explore. My Caribbean Charters can help you match your
                dates and time aboard with a yacht, cruising area and place to board.
              </p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 md:mt-10 lg:gap-6">
              {cruisingAreas.map(({ icon: Icon, title, description }) => (
                <Card key={title} className="rounded-xl border-[#061625]/10 bg-white text-[#061625]">
                  <CardHeader className="flex-row items-center gap-3 space-y-0 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#061625] text-[#EE9739]">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <CardTitle className="font-display text-xl font-normal italic leading-tight sm:text-2xl">
                      {title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-5 sm:px-6 sm:pb-6">
                    <p className="leading-relaxed text-[#061625]/80">{description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="mt-6 max-w-3xl text-sm leading-relaxed text-[#061625]/80">
              Considering Eleuthera or Harbour Island’s pink-sand beaches? Ask about a yacht and itinerary
              that suit that part of the Bahamas.
            </p>
            <Link
              href="#exumas-itinerary"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md font-medium underline decoration-[#061625]/40 underline-offset-4 hover:decoration-[#061625] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9739] focus-visible:ring-offset-4"
            >
              See the sample Exumas itinerary <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section aria-labelledby="bahamas-fleet" className="bg-white px-4 py-14 sm:px-8 md:py-20 lg:px-12">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6">
            <div className="max-w-2xl">
              <h2 id="bahamas-fleet" className={heading}>Find a yacht for your charter</h2>
              <p className="mt-4 leading-relaxed text-[#061625]/80">
                Compare sailing catamarans, motor yachts and other options listed for the Bahamas in the live
                charter catalogue. MCC can check which yachts suit your party, dates and preferred boarding point.
              </p>
            </div>
            <Button asChild size="lg" variant="outline" className="rounded-full px-6">
              <Link href={fleetHref} prefetch={false}>Open the Bahamas fleet <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>
        </section>

        <section
          id="exumas-itinerary"
          aria-labelledby="itinerary-heading"
          className="scroll-mt-24 bg-[#061625] px-4 py-14 text-white sm:px-8 md:py-20 lg:px-12"
        >
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
            <div>
              <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-[#EE9739]">7 nights aboard</p>
              <h2 id="itinerary-heading" className={heading}>Sample Exumas itinerary</h2>
              <p className="mt-4 max-w-lg leading-relaxed text-white/80">
                From the northern cays to Warderick Wells, a week gives you time for both sailing and days at
                anchor. Your captain will adapt the stops to the yacht, weather and local access conditions.
              </p>
            </div>
            <ol className="divide-y divide-white/20 border-y border-white/20">
              {itinerary.map(({ days, title, description }) => (
                <li key={days} className="grid gap-2 py-4 sm:grid-cols-[6rem_1fr] sm:gap-4">
                  <span className="pt-1 text-sm font-medium text-[#EE9739]">{days}</span>
                  <div>
                    <h3 className="font-display text-xl italic">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-white/80">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="bahamas-faq" className="bg-[#F8F7F4] px-4 py-14 sm:px-8 md:py-20">
          <div className="mx-auto max-w-3xl">
            <h2 id="bahamas-faq" className={heading}>Before you book</h2>
            <div className="mt-6 space-y-3">
              {questions.map(({ title, answer }) => (
                <details key={title} className="group rounded-xl border border-[#061625]/10 bg-white">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-5 py-4 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9739] [&::-webkit-details-marker]:hidden">
                    {title}
                    <ChevronDown className="size-5 shrink-0 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="px-5 pb-5 leading-relaxed text-[#061625]/80">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="enquire" aria-labelledby="proposal-heading" className="scroll-mt-24 bg-white px-4 py-14 text-center sm:px-8 md:py-20">
          <div className="mx-auto max-w-2xl">
            <h2 id="proposal-heading" className={heading}>Plan your Bahamas yacht charter</h2>
            <p className="mt-4 leading-relaxed text-[#061625]/80">
              Share your dates, party size and the islands you’d like to see. We’ll help you compare yachts and
              work out where to start your trip.
            </p>
            <Button asChild size="lg" className="mt-7 rounded-full px-6 text-[#061625]">
              <a href={proposalHref}>Get a Bahamas proposal <ArrowRight aria-hidden="true" /></a>
            </Button>
            <div className="mt-5">
              <a
                href="https://www.mycaribbeancharters.com/caribbean-yacht-charters/"
                className="inline-flex min-h-11 items-center rounded-md text-sm font-medium underline decoration-[#061625]/40 underline-offset-4 hover:decoration-[#061625] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9739] focus-visible:ring-offset-4"
              >
                Compare Caribbean charter styles
              </a>
            </div>
          </div>
        </section>
      </article>
      <Footer />
    </>
  );
}
