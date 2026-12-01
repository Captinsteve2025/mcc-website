import Image from "next/image";
import Link from "next/link";
import { Anchor, ArrowRight, Check, Footprints, MapPin, Waves } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { ArrivalRoutes } from "./ArrivalRoutes";
import { CharterBackdrop, CharterGallery, type GallerySlide } from "./CharterMedia";

import type { CabinYacht } from "@/app/bvi-cabin-charter/yachts";

type CabinCharterDetailProps = {
  yacht: CabinYacht;
  slides: readonly [GallerySlide, ...GallerySlide[]];
  boardingNote: string;
  boarding?: string;
  disembarkation?: string;
  yachtSpecs?: string;
  rateGuide?: string;
  exclusions?: readonly string[];
};

const photos = [
  { file: "sandy-spit", label: "Sandy Cay", alt: "A sailboat passing a small sandy island surrounded by turquoise water" },
  { file: "guana", label: "Guana Island", alt: "Aerial view of the green hillside and rocky coastline of Guana Island" },
  { file: "white-bay", label: "White Bay", alt: "Boats at anchor in the blue waters of White Bay, Jost Van Dyke" },
];

const steps = [
  { icon: Anchor, title: "Settle into your suite", text: "Meet your crew at the charter base and settle into your private cabin before heading out." },
  { icon: Waves, title: "Snorkel Monkey Point", text: "Head to Monkey Point on Guana Island to discover the marine life beneath the surface." },
  { icon: Footprints, title: "Stroll Cane Garden Bay", text: "Take your time along the shoreline or stop for a dip off this Tortola beach." },
  { icon: MapPin, title: "Explore Sandy Cay", text: "Walk the trails on Sandy Cay, relax on its beach, or stop at the nearby Soggy Dollar Bar on Jost Van Dyke." },
];

const packageInclusions = [
  "Air-conditioned double cabin with an en-suite bathroom",
  "Onboard meals and selected drinks",
  "Captain and steward/cook",
  "Linens, towels and beach towels",
  "Yacht fuel, water and insurance",
  "Snorkeling gear, sea kayak and paddleboards",
  "Trellis Bay ferry for Scrub Island departures",
];

const itinerary = [
  ["Jost Van Dyke", "Lunch at White Bay, then an evening at Great Harbour."],
  ["Sandy Cay and Norman Island", "Take the trail ashore or snorkel, then visit the sea caves before anchoring in Benures Bay."],
  ["The Indians and Peter Island", "Snorkel the reef and spend time around Deadman’s Bay."],
  ["Virgin Gorda", "Explore The Baths and Devil’s Bay, then sail to North Sound."],
  ["Anegada", "Explore the island’s beaches and salt ponds. Shore excursions and meals may cost extra."],
  ["Guana Island and Marina Cay", "Snorkel Monkey Point and spend the evening at Marina Cay."],
];

const container = "container mx-auto px-4 xl:max-w-6xl";
const heading = "font-display text-3xl font-normal italic md:text-4xl";

export function CabinCharterDetail({
  yacht,
  slides,
  boardingNote,
  boarding = "Meet the crew, settle into your cabin and have dinner aboard.",
  disembarkation = "Head back to your departure marina for morning disembarkation.",
  yachtSpecs,
  rateGuide,
  exclusions,
}: CabinCharterDetailProps) {
  const reservation = `/bvi-cabin-charter?yacht=${yacht.id}`;
  const fullItinerary = [["Boarding", boarding], ...itinerary, ["Return to base", disembarkation]];
  return (
    <>
      <Header />
      <section className="relative isolate flex min-h-[560px] items-end overflow-hidden bg-[#061625] text-white md:min-h-[70vh]">
        <CharterBackdrop />
        <div className={container + " relative pb-20 pt-28 md:pb-16"}>
          <Link href="/bvi-cabin-charter" className="text-sm font-medium uppercase tracking-[0.25em] text-[#EE9739] underline-offset-4 hover:underline">BVI Cabin Charters</Link>
          <h1 className="mt-3 font-display text-4xl font-normal italic md:text-5xl lg:text-6xl">{yacht.name} Cabin Charter</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/95">A private cabin, a dedicated crew, and a week exploring the British Virgin Islands.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full px-6 text-[#061625] focus-visible:ring-offset-[#061625]"><Link href={reservation + "#dates"}>Choose Dates &amp; Cabins</Link></Button>
            <Button asChild size="lg" variant="outline" className="rounded-full border-white/40 bg-white/10 px-6 text-white hover:bg-white/20 focus-visible:ring-offset-[#061625]"><a href="#getting-here">Plan Your Arrival</a></Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="rhythms-heading" className="bg-[#F8F7F4] py-14 text-[#061625] md:py-20">
        <div className={container}>
          <div className="rounded-3xl border border-[#061625]/10 bg-white px-6 py-9 text-center shadow-sm sm:px-12 sm:py-11">
            <h2 id="rhythms-heading" className={heading + " uppercase tracking-wide"}>Follow the rhythms of the sea and tropical trade winds</h2>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-[#061625]/85 md:text-lg">
              <strong>Here’s how it works:</strong> Book your own private en-suite cabin aboard a luxury catamaran, trading crowded cruise ships for a few new friends. Our captain handles the sailing while your private chef prepares fresh, island-inspired meals (sometimes featuring Mahi-Mahi or Tuna caught right off the stern!).
            </p>
            <p className="mx-auto mt-3 max-w-3xl text-base leading-relaxed text-[#061625]/85 md:text-lg">
              Settle into the rhythm of the trade winds as our catamaran’s shallow draft takes you straight into secluded coves and hidden snorkeling spots big ships can’t reach.
            </p>
          </div>
          <CharterGallery slides={slides} yachtName={yacht.name} />
        </div>
      </section>

      <section aria-labelledby="tortola-heading" className="bg-white py-14 text-[#061625] md:py-20">
        <div className={container}>
          <div className="overflow-hidden rounded-3xl bg-[#F8F7F4]">
            <div className="px-6 py-8 sm:px-10 sm:py-10">
              <h2 id="tortola-heading" className={heading}>Tortola Premium Cabin Charter</h2>
              <p className="mt-4 max-w-3xl leading-relaxed text-[#061625]/85 md:text-lg">Want to explore Tortola and the British Virgin Islands in fully catered luxury? You’ll find exactly what you’re looking for when you book our Tortola Premium by-the-cabin charter.</p>
              <p className="mt-3 max-w-3xl leading-relaxed text-[#061625]/85 md:text-lg">There are options galore, from hiking and safari tours to snorkeling and diving. Your premium cabin offers a retreat after a day spent exploring.</p>
            </div>
            <div className="grid grid-cols-2 gap-4 px-4 pb-4 sm:gap-5 sm:px-5 sm:pb-5 lg:grid-cols-4">
              {photos.map((photo, index) => (
                <figure key={photo.file} className={"relative m-0 min-h-40 overflow-hidden rounded-3xl sm:min-h-52 lg:min-h-64 " + (index === 0 ? "col-span-2" : "")}>
                  <Image src={"/images/ipanema-cabin/" + photo.file + ".webp"} alt={photo.alt} fill sizes={index === 0 ? "(min-width: 1152px) 530px, (min-width: 1024px) 50vw, 100vw" : "(min-width: 1152px) 260px, (min-width: 1024px) 25vw, 50vw"} className="object-cover" />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061625]/90 to-transparent px-4 pb-3 pt-8 text-sm font-semibold text-white">{photo.label}</figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div className="mt-8">
            <ArrivalRoutes boardingNote={boardingNote} />
          </div>

          <section className="mt-12 md:mt-16" aria-labelledby="steps-heading">
            <h2 id="steps-heading" className={heading}>From the Marina to the Cays</h2>
            <ol className="mt-6 grid list-none gap-6 lg:grid-cols-4">
              {steps.map(({ icon: Icon, title, text }) => (
                <li key={title} className="relative grid grid-cols-[auto_1fr] items-start gap-3 before:absolute before:-bottom-11 before:left-5 before:top-5 before:w-px before:bg-[#EE9739] last:before:hidden lg:block lg:before:bottom-auto lg:before:h-px lg:before:w-[calc(100%+1.5rem)]">
                  <span className="relative inline-flex size-10 items-center justify-center rounded-full border border-[#EE9739] bg-white text-[#061625]"><Icon size={19} aria-hidden="true" /></span>
                  <div className="pb-1 lg:mt-4 lg:pr-3">
                    <h3 className="inline-flex rounded-full bg-[#F8F7F4] px-3 py-1.5 text-sm font-semibold">{title}</h3>
                    <p className="mt-2 leading-relaxed text-[#061625]/85">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8 grid overflow-hidden rounded-3xl bg-[#061625] text-white md:grid-cols-[5fr_7fr]">
              <div className="self-center p-6 sm:p-9">
                <h3 className="font-display text-2xl italic md:text-3xl">The Tortola Dream Premium Cruise</h3>
                <p className="mt-4 max-w-lg leading-relaxed text-white/90">All in all, the Tortola Dream Premium cruise is the ultimate treat. A crewed, catered, fully planned sailing gives you a view of the BVI you won’t want to miss.</p>
                <Button asChild className="mt-5 rounded-full text-[#061625] focus-visible:ring-offset-[#061625]"><Link href={reservation + "#enquire"}>Enquire About {yacht.name} <ArrowRight aria-hidden="true" /></Link></Button>
              </div>
              <div className="relative aspect-[6/5] overflow-hidden md:aspect-[4/3]">
                <Image src="/images/ipanema-cabin/hiking-wide.webp" alt="Hikers looking out over the British Virgin Islands from a rocky trail" fill sizes="(min-width: 1152px) 654px, (min-width: 768px) 58vw, calc(100vw - 32px)" className="object-cover object-[center_46%]" />
              </div>
            </div>
          </section>
        </div>
      </section>

      <section aria-labelledby="package-heading" className="bg-[#F8F7F4] py-14 text-[#061625] md:py-20">
        <div className={container + " grid items-start gap-6 md:grid-cols-2"}>
          <div className="rounded-3xl bg-white p-6 sm:p-8">
            <h2 id="package-heading" className={heading}>What’s Included</h2>
            <ul className="mt-4 grid gap-3">
              {packageInclusions.map(item => <li key={item} className="flex gap-3"><Check size={17} className="mt-1 shrink-0" aria-hidden="true" />{item}</li>)}
            </ul>
            {exclusions ? (
              <section aria-labelledby="exclusions-heading" className="mt-6 border-t border-[#061625]/10 pt-5">
                <h3 id="exclusions-heading" className="font-display text-2xl italic">Not Included in the Charter</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
                  {exclusions.map(item => <li key={item}>{item}</li>)}
                </ul>
              </section>
            ) : (
              <p className="mt-5 text-sm leading-relaxed text-[#061625]/80">Budget separately for travel insurance, premium drinks, guest-requested dockage, transfers, personal expenses and crew gratuities.</p>
            )}
          </div>
          <div className="rounded-3xl bg-white p-6 sm:p-8">
            <h2 className={heading}>Itinerary and Rates</h2>
            {yachtSpecs && <p className="mt-4 font-medium">{yachtSpecs}</p>}
            <p className="mt-4 leading-relaxed">The crew adapts the route to conditions and your departure marina. Check the calendar for sailing dates and cabin prices.</p>
            {rateGuide && <p className="mt-3 text-sm leading-relaxed text-[#061625]/85">{rateGuide}</p>}
            <a href="/images/ipanema-cabin/bvi-map.webp" aria-label="Open the full British Virgin Islands map" className="mt-4 block max-w-xs rounded-xl border border-[#061625]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9739] focus-visible:ring-offset-2">
              <Image src="/images/ipanema-cabin/bvi-map.webp" alt="Map of the British Virgin Islands showing Tortola, Jost Van Dyke, Virgin Gorda and Anegada" width={612} height={407} sizes="(max-width: 390px) calc(100vw - 80px), 320px" className="h-auto w-full rounded-xl" />
            </a>
            <details className="mt-4 rounded-2xl border border-[#061625]/15 p-4">
              <summary className="cursor-pointer font-semibold">Sample eight-day itinerary</summary>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
                {fullItinerary.map(([stop, text]) => <li key={stop}><strong>{stop}</strong> · {text}</li>)}
              </ol>
            </details>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <Button asChild variant="outline" className="rounded-full"><Link href={reservation + "#dates"}>See dates and pricing</Link></Button>
              <a href="https://www.mycaribbeancharters.com/cabin-charter-cancellation/" className="text-sm font-semibold underline underline-offset-4">Cancellation policy</a>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
