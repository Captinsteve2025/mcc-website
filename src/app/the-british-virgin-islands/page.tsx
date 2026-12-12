import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Anchor, ArrowRight, MapPin } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { CharterConcierge } from "@/components/concierge/CharterConcierge";
import { Button } from "@/components/ui/button";
import { proposalPath } from "@/lib/charter-enquiry-fields";
import { getRelatedCharterPages } from "@/lib/related-charter-pages";
import { BviFeaturedYachtCards } from "@/app/destinations/british-virgin-islands/BviFeaturedYachtCards";

export const dynamic = "force-dynamic";

const path = "/the-british-virgin-islands";
const canonical = `https://www.mycaribbeancharters.com${path}`;
const title = "BVI Yacht Charter | British Virgin Islands Luxury Yachts";
const description = "Plan a British Virgin Islands yacht charter from Tortola. Explore Virgin Gorda, Norman Island and Jost Van Dyke, browse BVI yachts and request a tailored proposal.";
const heroImage = "/images/charter-blog/e46e4217c0aef3ba578e.webp";
const heroAlt = "Granite boulders at The Baths on Virgin Gorda in the British Virgin Islands";
const fleetHref = "/charter-yachts?destination=british-virgin-islands";
const proposalHref = `${proposalPath}?destination=british-virgin-islands#enquire`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: {
    title,
    description,
    type: "website",
    url: canonical,
    siteName: "My Caribbean Charters",
    images: [{ url: new URL(heroImage, canonical).href, width: 1920, height: 1217, alt: heroAlt }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [new URL(heroImage, canonical).href],
  },
};

const anchorages = [
  {
    name: "Norman Island",
    image: "/images/bvi-hidden-gems/norman-caves.webp",
    alt: "Rocky cave entrances above the water at Norman Island",
    description: "Start in The Bight and snorkel near the mouths of the caves, or ask your captain about a stop at The Indians.",
  },
  {
    name: "Cooper Island",
    image: "/images/bvi-hidden-gems/cooper-island.webp",
    alt: "Boats moored off Cooper Island in Manchioneel Bay",
    description: "Stop in Manchioneel Bay for time ashore or snorkel around Cistern Point when conditions allow.",
  },
  {
    name: "Anegada",
    image: "/images/sail-stay/anegada.webp",
    alt: "White sand and turquoise water off Anegada",
    description: "Leave a day for the low-lying coral island’s quiet beaches and local lobster. Your captain will confirm whether the passage suits your route and the weather.",
  },
  {
    name: "Jost Van Dyke",
    image: "/images/sail-stay/itinerary/white-bay.webp",
    alt: "Boats anchored in White Bay on Jost Van Dyke",
    description: "Spend an afternoon swimming or visiting the beach bars at White Bay, or go ashore in Great Harbour.",
  },
];

const itinerary = [
  { days: "Days 1–2", stop: "Tortola, Norman Island & Peter Island", description: "Board at your confirmed Tortola marina. Sail to Norman Island to snorkel and leave time for a swim off Peter Island." },
  { days: "Days 3–4", stop: "Cooper Island & Virgin Gorda", description: "Stop in Manchioneel Bay, then head to Virgin Gorda to explore the granite boulders and grottoes at The Baths." },
  { days: "Days 5–6", stop: "Anegada & Jost Van Dyke", description: "If conditions allow, sail to Anegada for its beaches, then head west for time ashore on Jost Van Dyke." },
  { days: "Day 7", stop: "Return to Tortola", description: "Plan a last swim if time allows, then return to your confirmed Tortola marina for disembarkation." },
];

const planningDetails: Record<string, string> = {
  "/best-time-bvi-yacht-charter": "Compare sailing conditions and quieter weeks.",
  "/bvi-yacht-charter-cost": "See what can affect your budget and what to ask about your quote.",
};
const planningLinks = [
  ...getRelatedCharterPages(path).map((page) => ({ ...page, detail: planningDetails[page.href] })),
  { href: "/november-in-the-bvi-golden-light-yacht", label: "Sailing the BVI in November", detail: "See what weather and sailing conditions to expect and when to book." },
  { href: "/sail-stay-bvi", label: "BVI Sail & Stay", detail: "Combine sailing with time at a private villa." },
];

const faqs = [
  {
    question: "Can I charter a yacht without sailing experience?",
    answer: "Yes. On a crewed charter, your captain handles the yacht and helps plan the route. For a bareboat charter, the operator will assess the skipper’s experience and qualifications before confirming the booking.",
  },
  {
    question: "What is included on a crewed charter?",
    answer: "Your proposal sets out the yacht, crew and any meals, beverages or equipment included for your dates. Ask your broker to confirm what is included and which expenses are separate.",
  },
  {
    question: "What travel documents should I check before departure?",
    answer: "Check the current entry requirements for your nationality and each territory on your route before booking flights or ferries. Your broker can confirm your boarding point and discuss any planned border crossings with your operator.",
  },
];

const container = "mx-auto max-w-6xl px-4 sm:px-6 lg:px-8";
const sectionHeading = "font-display text-3xl font-normal italic leading-tight md:text-4xl";
const primaryButton = "min-h-12 rounded-full px-5 text-[#061625] focus-visible:ring-offset-[#061625] sm:px-7";
const secondaryButton = "min-h-12 rounded-full border border-white/50 bg-white/10 px-5 text-white hover:bg-white/25 focus-visible:ring-offset-[#061625] sm:px-7";
const contentLink = "font-semibold underline decoration-[#D85F2D] underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#061625]";

export default function BVIDestinationPage() {
  return (
    <>
      <Header />
      <article id="bvi-content" aria-labelledby="bvi-title" className="bg-white text-[#061625]">
        <header className="relative isolate flex min-h-[33rem] items-end overflow-hidden bg-[#061625] text-white sm:min-h-[37rem] lg:min-h-[39rem]">
          <Image src={heroImage} alt={heroAlt} fill sizes="100vw" priority className="-z-20 object-cover object-[62%_center] sm:object-center" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061625] via-[#061625]/65 to-[#061625]/25" />
          <div className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-[#061625]/90 to-transparent" />
          <div className={`${container} w-full pb-12 pt-36 sm:pb-16`}>
            <h1 id="bvi-title" className="max-w-3xl font-display text-4xl font-normal italic leading-tight md:text-5xl lg:text-6xl">
              British Virgin Islands
            </h1>
            <p className="mt-4 max-w-xl leading-relaxed text-white/90 sm:text-lg">
              Sail from Tortola to the boulders at The Baths, the caves off Norman Island and the beaches of Jost Van Dyke. We’ll help you choose a yacht and plan the route around your group.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className={primaryButton}>
                <a href={fleetHref}>View BVI Charter Yachts <ArrowRight aria-hidden="true" /></a>
              </Button>
              <Button asChild size="lg" variant="outline" className={secondaryButton}>
                <Link href={proposalHref}>Request a BVI proposal</Link>
              </Button>
              <CharterConcierge destination="british-virgin-islands" />
            </div>
          </div>
        </header>

        <section aria-labelledby="bvi-boarding" className="bg-[#F8F7F4] py-12 md:py-16">
          <div className={`${container} grid gap-6 md:grid-cols-2 md:gap-12`}>
            <div>
              <h2 id="bvi-boarding" className={sectionHeading}>Where to board in the BVI</h2>
              <p className="mt-4 leading-relaxed text-[#061625]/80">
                Short passages between islands give you time to swim and go ashore. Many charters board on Tortola. Ask us to confirm your marina and transfer before booking travel.
              </p>
            </div>
            <ul className="divide-y divide-[#061625]/15 border-y border-[#061625]/15">
              <li className="flex gap-3 py-4">
                <MapPin aria-hidden="true" className="mt-1 size-5 shrink-0" />
                <div>
                  <h3 className="font-display text-xl italic">Fly into Beef Island</h3>
                  <p className="mt-1 leading-relaxed text-[#061625]/80">Terrance B. Lettsome International Airport (EIS) is on Beef Island, which is connected to Tortola by road.</p>
                </div>
              </li>
              <li className="flex gap-3 py-4">
                <Anchor aria-hidden="true" className="mt-1 size-5 shrink-0" />
                <div>
                  <h3 className="font-display text-xl italic">Arrive via St. Thomas</h3>
                  <p className="mt-1 leading-relaxed text-[#061625]/80">Some guests fly to St. Thomas and continue to Tortola by ferry or private transfer. Confirm the sailing schedule, entry requirements and arrival dock for your dates.</p>
                </div>
              </li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="bvi-islands" className={`${container} py-12 md:py-16`}>
          <h2 id="bvi-islands" className={sectionHeading}>Islands and anchorages to explore</h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {anchorages.map(({ name, image, alt, description: detail }) => (
              <li key={name} className="overflow-hidden rounded-xl border border-[#061625]/10 bg-white">
                <div className="relative aspect-[4/3] bg-[#F8F7F4]">
                  <Image src={image} alt={alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
                <div className="p-5">
                  <h3 className="font-display text-xl italic">{name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#061625]/80">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="featured-bvi-yachts" className="bg-[#F8F7F4] py-12 md:py-16">
          <div className={container}>
            <div className="mb-8 text-center">
              <h2 id="featured-bvi-yachts" className={sectionHeading}>Featured BVI Charter Yachts</h2>
              <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-[#061625]/80">
                Explore yachts listed for the British Virgin Islands. Our team can confirm availability for your dates.
              </p>
            </div>
            <Suspense fallback={<p className="mb-10 text-center text-[#061625]/75">Loading BVI yacht listings…</p>}>
              <BviFeaturedYachtCards />
            </Suspense>
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" className={primaryButton}>
                <a href={fleetHref}>View All BVI Yachts <ArrowRight aria-hidden="true" /></a>
              </Button>
              <Button asChild size="lg" variant="outline" className="min-h-12 rounded-full px-5 sm:px-7">
                <Link href="/bvi-cabin-charter">Explore BVI cabin charters</Link>
              </Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="bvi-itinerary" className="bg-[#F8F7F4] py-12 md:py-16">
          <div className={container}>
            <h2 id="bvi-itinerary" className={sectionHeading}>A sample seven-day BVI itinerary</h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-[#061625]/80">
              Start and finish in Tortola. Your captain can adjust this route for the weather, sailing distances and places your group wants to spend more time.
            </p>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2">
              {itinerary.map(({ days, stop, description: detail }) => (
                <li key={days} className="rounded-xl border border-[#061625]/10 bg-white p-5">
                  <p className="text-sm font-semibold">{days}</p>
                  <h3 className="mt-1 font-display text-xl italic">{stop}</h3>
                  <p className="mt-2 leading-relaxed text-[#061625]/80">{detail}</p>
                </li>
              ))}
            </ol>
            <Link className={`${contentLink} mt-4 inline-flex items-center gap-2 py-2`} href="/the-best-caribbean-yacht-charter-itineraries-for-families">
              Read the full BVI family itinerary <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </section>

        <section aria-labelledby="bvi-planning" className={`${container} grid gap-10 py-12 md:grid-cols-2 md:py-16`}>
          <nav aria-label="Related charter planning">
            <h2 id="bvi-planning" className={sectionHeading}>Plan your BVI charter</h2>
            <ul className="mt-5 space-y-4">
              {planningLinks.map(({ href, label, detail }) => (
                <li key={href}>
                  <Link href={href} className={contentLink}>{label}</Link>
                  {detail && <p className="mt-1 text-sm leading-relaxed text-[#061625]/80">{detail}</p>}
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className={sectionHeading}>BVI charter FAQs</h2>
            <div className="mt-5 divide-y divide-[#061625]/15 border-y border-[#061625]/15">
              {faqs.map(({ question, answer }) => (
                <details className="py-4" key={question}>
                  <summary className="cursor-pointer font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#061625]">{question}</summary>
                  <p className="mt-2 leading-relaxed text-[#061625]/80">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="enquire" aria-labelledby="bvi-proposal" className="scroll-mt-24 bg-[#061625] py-12 text-white md:py-16">
          <div className={container}>
            <h2 id="bvi-proposal" className={sectionHeading}>Get a tailored BVI yacht proposal</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-white/80">
              Share your travel dates, party size and the islands you want to visit. Our team can suggest yachts and help you plan where to board.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg" className={primaryButton}>
                <Link href={proposalHref}>Get a tailored BVI proposal <ArrowRight aria-hidden="true" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className={secondaryButton}>
                <a href={fleetHref}>Browse BVI Yachts</a>
              </Button>
            </div>
          </div>
        </section>
      </article>
      <Footer />
    </>
  );
}
