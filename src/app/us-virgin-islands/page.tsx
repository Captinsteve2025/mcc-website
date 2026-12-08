import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Anchor, ArrowRight, Compass, MapPin, Waves } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { CharterConcierge } from "@/components/concierge/CharterConcierge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { proposalPath } from "@/lib/charter-enquiry-fields";

const canonical = "https://www.mycaribbeancharters.com/us-virgin-islands/";
const title = "USVI Yacht Charter | St Thomas & St John Private Yachts";
const description = "Plan a private US Virgin Islands yacht charter from St. Thomas, explore St. John and St. Croix, and compare crewed yachts, boarding options and itineraries.";
const heroImage = "/images/usvi-snorkeling.webp";
const heroAlt = "Snorkeler beneath clear water off a green US Virgin Islands coastline";
const fleetHref = "/charter-yachts?destination=us-virgin-islands";
const proposalHref = `${proposalPath}?destination=us-virgin-islands`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: {
    title,
    description,
    url: canonical,
    type: "website",
    locale: "en_US",
    siteName: "My Caribbean Charters",
    images: [{ url: new URL(heroImage, canonical).href, width: 1440, height: 810, alt: heroAlt }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [new URL(heroImage, canonical).href],
  },
};

const islands = [
  {
    name: "St. Thomas",
    icon: Anchor,
    description: "Start in Charlotte Amalie, where the waterfront is lined with historic buildings and shops. Spend your first afternoon at Honeymoon Beach on nearby Water Island, or plan a swim at Magens Bay on St. Thomas’s north shore.",
  },
  {
    name: "St. John",
    icon: Waves,
    description: "Spend a few days in and around Virgin Islands National Park. Snorkel at Trunk Bay or Maho Bay, walk to the Annaberg ruins above Leinster Bay, and go ashore for dinner in Cruz Bay.",
  },
  {
    name: "St. Croix",
    icon: Compass,
    description: "Walk Christiansted’s historic waterfront or plan a visit to Buck Island Reef National Monument for its underwater trail. St. Croix is farther south across open water. Ask MCC whether to include the passage or arrange a separate charter from St. Croix.",
  },
];

const itinerary = [
  {
    days: "Days 1–2",
    stop: "St. Thomas & Water Island",
    description: "Meet your crew at the confirmed St. Thomas marina, then head to Water Island. On your second day, cruise along St. Thomas’s north shore toward Magens Bay.",
  },
  {
    days: "Days 3–4",
    stop: "Lovango Cay & St. John’s north shore",
    description: "Pause near Lovango Cay, then explore St. John’s north shore. Leave time to snorkel at Maho Bay and walk up to the Annaberg ruins from Leinster Bay.",
  },
  {
    days: "Days 5–6",
    stop: "St. John’s south shore & Cruz Bay",
    description: "Head toward Salt Pond Bay or Great Lameshur Bay for a swim or a paddle. Return west for time ashore in Cruz Bay.",
  },
  {
    days: "Days 7–8",
    stop: "Back to St. Thomas",
    description: "Spend your last full day swimming or snorkeling near St. Thomas, then return to your confirmed marina on Day 8 for disembarkation.",
  },
];

const contentLink = "font-medium underline decoration-[#D85F2D] underline-offset-4 focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#061625]";
const sectionHeading = "font-display text-3xl font-normal italic leading-tight md:text-4xl";
const primaryButton = "min-h-12 rounded-full px-5 text-[#061625] focus-visible:ring-offset-[#061625] sm:px-7";

export default function USVirginIslandsPage() {
  return (
    <>
      <Header />
      <div id="usvi-content">
        <section aria-labelledby="usvi-heading" className="relative isolate flex min-h-[33rem] items-end overflow-hidden bg-[#061625] px-4 pb-12 pt-36 text-white sm:min-h-[37rem] sm:px-6 sm:pb-16 lg:min-h-[39rem]">
          <Image src={heroImage} alt={heroAlt} fill sizes="100vw" priority className="-z-20 object-cover object-[62%_center] sm:object-center" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061625] via-[#061625]/65 to-[#061625]/10" />
          <div className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-[#061625]/90 to-transparent" />
          <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-3xl">
              <h1 id="usvi-heading" className="font-display text-4xl font-normal italic leading-tight md:text-5xl lg:text-6xl">
                US Virgin Islands Yacht Charter
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
                Board a private crewed yacht in St. Thomas and explore the bays and trails of St. John. If St. Croix is on your list, we’ll help you plan it around your yacht and dates.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg" className={primaryButton}>
                  <a href={fleetHref}>Browse USVI yachts <ArrowRight aria-hidden="true" /></a>
                </Button>
                <Button asChild size="lg" variant="outline" className="min-h-12 rounded-full border border-white/50 bg-white/10 px-5 text-white backdrop-blur-sm hover:bg-white/25 focus-visible:ring-offset-[#061625] sm:px-7">
                  <Link href={proposalHref}>Request a USVI proposal</Link>
                </Button>
              <CharterConcierge destination="us-virgin-islands" />
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="usvi-islands" className="bg-[#F8F7F4] px-4 py-14 text-[#061625] sm:px-6 md:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 id="usvi-islands" className={sectionHeading}>Explore St. Thomas, St. John &amp; St. Croix</h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-[#061625]/80">
              St. Thomas and St. John are close enough to spend more of your day ashore or in the water. St. Croix offers a different pace, with historic Christiansted and reef trips from its north coast.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-3 lg:gap-6">
              {islands.map(({ name, icon: Icon, description }) => (
                <Card key={name} className="rounded-xl border-[#061625]/10 bg-white p-5 text-[#061625] shadow-sm sm:p-6">
                  <span className="mb-4 inline-flex size-10 items-center justify-center rounded-full bg-[#061625] text-[#EE9739]">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-2xl italic">{name}</h3>
                  <p className="mt-3 leading-relaxed text-[#061625]/80">{description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="usvi-boarding" className="bg-white px-4 py-14 text-[#061625] sm:px-6 md:py-20">
          <div className="mx-auto grid max-w-6xl gap-7 md:grid-cols-3 md:gap-10">
            <div>
              <h2 id="usvi-boarding" className={sectionHeading}>Where to board</h2>
              <p className="mt-4 leading-relaxed text-[#061625]/80">
                Confirm the boarding dock and transfer with MCC before booking flights or a ferry. The right meeting point depends on your yacht, itinerary and dates.
              </p>
            </div>
            <ul className="divide-y divide-[#061625]/15 border-y border-[#061625]/15 md:col-span-2">
              <li className="flex gap-3 py-4 sm:gap-4">
                <MapPin className="mt-1 size-5 shrink-0 text-[#061625]" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-xl italic">St. Thomas</h3>
                  <p className="mt-1 leading-relaxed text-[#061625]/80">
                    Fly into Cyril E. King Airport (STT). Ask about <Link className={contentLink} href="https://www.igymarinas.com/marinas/marina-yacht-haven-grande/">Yacht Haven Grande</Link> in Charlotte Amalie or <Link className={contentLink} href="https://www.igymarinas.com/marinas/american-yacht-harbor/">American Yacht Harbor</Link> at Red Hook.
                  </p>
                </div>
              </li>
              <li className="flex gap-3 py-4 sm:gap-4">
                <MapPin className="mt-1 size-5 shrink-0 text-[#061625]" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-xl italic">St. John</h3>
                  <p className="mt-1 leading-relaxed text-[#061625]/80">
                    Take the <Link className={contentLink} href="https://www.viport.com/schedules-ferrycargoschedules">passenger ferry from Red Hook</Link> to Cruz Bay. Some operators offer pickup near the National Park Visitor Center in Cruz Bay. Ask your crew to confirm the meeting point and boarding arrangements.
                  </p>
                </div>
              </li>
              <li className="flex gap-3 py-4 sm:gap-4">
                <MapPin className="mt-1 size-5 shrink-0 text-[#061625]" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-xl italic">St. Croix</h3>
                  <p className="mt-1 leading-relaxed text-[#061625]/80">
                    Fly into Henry E. Rohlsen Airport (STX) for a St. Croix departure. Some local charter operators board at <Link className={contentLink} href="https://greencaymarina.com/">Green Cay Marina</Link> near Christiansted. Confirm whether your preferred yacht boards there before booking travel.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </section>

        <section id="usvi-itinerary" aria-labelledby="usvi-itinerary-heading" className="scroll-mt-24 bg-[#F8F7F4] px-4 py-14 text-[#061625] sm:px-6 md:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 id="usvi-itinerary-heading" className={sectionHeading}>Sample 7-night USVI yacht charter itinerary</h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-[#061625]/80">
              This sample starts and ends in St. Thomas and stays in US waters. Your captain will adapt the route to the weather, your yacht and <Link className={contentLink} href="https://www.nps.gov/viis/planyourvisit/quick-mooring-information.htm">National Park mooring and access rules</Link>.
            </p>
            <ol className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {itinerary.map(({ days, stop, description }) => (
                <li key={days} className="border-t border-[#061625]/20 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#061625]/75">{days}</p>
                  <h3 className="mt-2 font-display text-xl italic sm:text-2xl">{stop}</h3>
                  <p className="mt-2 leading-relaxed text-[#061625]/80">{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="usvi-crossing" className="bg-white px-4 py-14 text-[#061625] sm:px-6 md:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="rounded-xl border border-[#061625]/15 p-5 sm:p-8 md:p-10">
              <h2 id="usvi-crossing" className={sectionHeading}>Can I cruise from the USVI to the BVI?</h2>
              <div className="mt-4 max-w-3xl space-y-4 leading-relaxed text-[#061625]/80">
                <p>
                  The British Virgin Islands are a separate jurisdiction. A USVI departure does not guarantee BVI access. Before booking a combined trip, ask MCC to confirm that your yacht can operate the route, including any planned pickups or drop-offs, and has the required BVI charter licence and cruising permits where applicable.
                </p>
                <p>
                  The captain must clear BVI Customs and Immigration at an approved port of entry and report the yacht’s return to U.S. Customs and Border Protection. Bring a valid passport for each guest and check visa or re-entry requirements for each traveller’s nationality and status.
                </p>
                <p>
                  U.S. citizens travelling directly between the U.S. mainland and the USVI without a foreign stop generally do not need a passport. Check current identification and entry requirements for your full route.
                </p>
              </div>
              <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
                <li><Link className={contentLink} href="https://gov.vg/news/ministry-finance-launches-crvl-portal-vessel-licences-and-cruising-permits">BVI charter licensing</Link></li>
                <li><Link className={contentLink} href="https://www.bvitourism.com/travel/entry-requirements">BVI passport and entry rules</Link></li>
                <li><Link className={contentLink} href="https://www.help.cbp.gov/s/article/Article-1029">U.S. vessel arrival rules</Link></li>
                <li><Link className={contentLink} href="https://www.help.cbp.gov/s/article/Article-1443?language=en_US">U.S. territory travel documents</Link></li>
              </ul>
            </div>
          </div>
        </section>

        <section id="enquire" aria-labelledby="usvi-planning" className="scroll-mt-24 bg-[#061625] px-4 py-14 text-white sm:px-6 md:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 id="usvi-planning" className={sectionHeading}>Plan your USVI yacht charter</h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-white/85">
              Explore sailing catamarans and motor yachts in the live catalogue. Tell us your dates, guest count and preferred islands so we can confirm yacht availability, boarding and what your crewed charter includes.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Button asChild size="lg" className={primaryButton}>
                <Link href={proposalHref}>Get a tailored proposal <ArrowRight aria-hidden="true" /></Link>
              </Button>
              <Link className="rounded-sm font-medium text-white underline decoration-[#EE9739] underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]" href={fleetHref}>View the live USVI fleet</Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/25 pt-5 text-sm">
              <li><Link className="rounded-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]" href="https://www.mycaribbeancharters.com/virgin-islands/">Explore the wider Virgin Islands</Link></li>
              <li><Link className="rounded-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]" href="/destinations/british-virgin-islands">Compare British Virgin Islands charters</Link></li>
            </ul>
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
