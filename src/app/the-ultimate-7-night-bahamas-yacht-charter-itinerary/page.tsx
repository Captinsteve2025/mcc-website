import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { proposalPath } from "@/lib/charter-enquiry-fields";

const site = "https://www.mycaribbeancharters.com";
const canonical = `${site}/the-ultimate-7-night-bahamas-yacht-charter-itinerary/`;
const title = "The Ultimate 7-Night Bahamas Yacht Charter Itinerary";
const description = "Plan seven nights aboard a crewed yacht from Nassau through the Exuma Cays. Explore Warderick Wells, Staniel Cay and Shroud Cay before disembarking on Day 8.";
const heroImage = "/images/bahamas-exumas.webp";
const imageAlt = "Aerial view of yachts among the turquoise shallows of the Exuma Cays";
const socialImage = { url: `${site}${heroImage}`, alt: imageAlt, width: 1568, height: 980 };
const proposal = `${proposalPath}?destination=bahamas`;
const fleet = "/charter-yachts?destination=bahamas";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, type: "article", siteName: "My Caribbean Charters", images: [socialImage] },
  twitter: { card: "summary_large_image", title, description, images: [socialImage] },
};

const days = [
  {
    stop: "Board in Nassau",
    overnight: "Rose Island or Nassau",
    copy: "Meet your crew at the agreed Nassau-area marina. If you board early and conditions are settled, make the short passage to Rose Island for a swim and your first dinner aboard. A late arrival or an exposed anchorage can mean spending the first night at the marina instead.",
  },
  {
    stop: "Sail to Highbourne Cay",
    overnight: "Highbourne Cay area",
    copy: "Set out for the northern Exumas on one of the longer passages of the week. Near Highbourne Cay, there may be time to swim or walk the beach before dinner aboard. The skipper chooses a suitable overnight stop for the yacht and the forecast.",
  },
  {
    stop: "Explore Warderick Wells",
    overnight: "Warderick Wells area",
    copy: "Sail into the Exuma Cays Land and Sea Park. If a suitable mooring is available, go ashore for the view from Boo Boo Hill or ask the crew about a sheltered snorkel. The park is a no-take zone, so leave shells and marine life where you find them.",
  },
  {
    stop: "Visit Staniel Cay",
    overnight: "Staniel Cay area",
    copy: "Head south to Staniel Cay. Thunderball Grotto is an option when the crew is satisfied with the tide and current. Nearby Big Major Cay is home to the swimming pigs. Depending on the day, head ashore at Staniel Cay or spend the rest of the afternoon on the water.",
  },
  {
    stop: "Turn north at Compass Cay",
    overnight: "Compass Cay area",
    copy: "Take a shorter passage north toward Compass Cay. If the marina is accepting visitors, take the tender ashore and look for nurse sharks near the docks. If access is limited, ask your crew about a sheltered spot for paddleboarding or a quiet lunch aboard.",
  },
  {
    stop: "Follow the mangroves at Shroud Cay",
    overnight: "Shroud Cay area",
    copy: "Work your way north through the Exuma Cays Land and Sea Park. If the tide and park access allow, explore Shroud Cay’s mangrove creeks with your crew by tender or kayak. If the next day’s crossing looks unsettled, the skipper may move the yacht farther north or return to Nassau early.",
  },
  {
    stop: "Return to Nassau",
    overnight: "Nassau area",
    copy: "Allow most of the day for the crossing back from the Exumas. Your crew aims to be back in the Nassau area by evening, leaving time for a final dinner and a seventh night aboard near the agreed departure marina.",
  },
  {
    stop: "Disembark in Nassau",
    copy: "Have breakfast aboard if your schedule allows, then say goodbye to the crew at the confirmed marina and meet your transfer. Ask MCC to confirm your disembarkation time before booking onward flights.",
  },
];

const container = "mx-auto max-w-6xl px-4 sm:px-6 lg:px-8";
const sectionHeading = "font-display text-3xl font-normal italic md:text-4xl";
const pill = "h-auto min-h-12 max-w-full whitespace-normal rounded-full px-5 py-3 text-center font-semibold sm:px-6";
const primaryPill = `${pill} text-[#061625] ring-offset-[#061625]`;
const secondaryPill = `${pill} border border-white/50 bg-white/10 text-white shadow-none ring-offset-[#061625] hover:bg-white/20 active:bg-white/25`;

export default function ExumasItineraryPage() {
  return (
    <>
      <Header />
      <article className="bg-white text-[#061625]">
        <section aria-labelledby="itinerary-title" className="relative isolate flex min-h-[34rem] items-end bg-[#061625] text-white lg:min-h-[38rem]">
          <Image src={heroImage} alt={imageAlt} fill sizes="100vw" priority className="-z-20 object-cover object-[62%_center] md:object-center" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061625] via-[#061625]/65 to-[#061625]/55" />
          <div className={`${container} w-full pb-12 pt-28 sm:pb-16 lg:pb-20`}>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[#EE9739]">Nassau to the Exuma Cays</p>
            <h1 id="itinerary-title" className="max-w-4xl text-balance font-display text-4xl font-normal italic leading-tight md:text-5xl lg:text-6xl">
              The Ultimate <span className="whitespace-nowrap">7-Night</span> Bahamas Yacht Charter Itinerary
            </h1>
            <p className="mt-5 max-w-xl leading-relaxed text-white/95 sm:text-lg">
              Eight days and seven nights aboard a private crewed yacht, with island stops from Highbourne Cay to Staniel Cay and a final night back in Nassau.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild className={primaryPill}>
                <Link href={proposal}>Request a Bahamas proposal <ArrowRight aria-hidden="true" /></Link>
              </Button>
              <Button asChild className={secondaryPill}>
                <a href="#day-by-day">Explore the itinerary <ArrowDown aria-hidden="true" /></a>
              </Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="route-overview" className="border-b border-[#061625]/10 bg-[#F8F7F4]">
          <div className={`${container} grid gap-8 py-12 md:py-16 lg:grid-cols-2 lg:items-center lg:gap-16`}>
            <div>
              <h2 id="route-overview" className={sectionHeading}>Your Exumas route at a glance</h2>
              <p className="mt-4 max-w-xl leading-relaxed text-[#061625]/85">
                Start and finish in the Nassau area. The yacht crosses back on Day 7, with disembarkation the next morning. Palm Cay Marina is one possible boarding point. MCC and your crew will confirm where and when to board and disembark.
              </p>
            </div>
            <dl className="grid gap-4 rounded-2xl border border-[#061625]/10 bg-white p-5 text-sm sm:grid-cols-3 sm:p-6">
              <div>
                <dt className="font-semibold">Board</dt>
                <dd className="mt-1">Day 1 · Nassau area</dd>
              </div>
              <div>
                <dt className="font-semibold">Stay aboard</dt>
                <dd className="mt-1">7 nights</dd>
              </div>
              <div>
                <dt className="font-semibold">Disembark</dt>
                <dd className="mt-1">Day 8 · Nassau area</dd>
              </div>
            </dl>
          </div>
        </section>

        <section id="day-by-day" aria-labelledby="itinerary-days" className={`${container} scroll-mt-24 py-12 md:py-16`}>
          <h2 id="itinerary-days" className={sectionHeading}>Day by day through the Exumas</h2>
          <nav aria-label="Jump to an itinerary day" className="mt-5">
            <ul className="grid max-w-xl grid-cols-4 gap-2 sm:grid-cols-8">
              {days.map(({ stop }, index) => (
                <li key={stop}>
                  <a href={`#day-${index + 1}`} className="flex min-h-11 items-center justify-center rounded-full border border-[#061625]/20 px-1 text-sm font-semibold hover:bg-[#F8F7F4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D85F2D]">
                    Day {index + 1}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ol role="list" aria-labelledby="itinerary-days" className="mt-7 divide-y divide-[#061625]/15 border-y border-[#061625]/15">
            {days.map(({ stop, overnight, copy }, index) => (
              <li key={stop} className="grid gap-3 px-1 py-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-8 md:px-4 md:py-8">
                <div>
                  <h3 id={`day-${index + 1}`} tabIndex={-1} className="scroll-mt-24 font-display text-2xl font-normal italic leading-snug focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D85F2D]">
                    <span className="mb-1 block font-sans text-sm font-semibold not-italic">Day {index + 1}</span>{" "}
                    {stop}
                  </h3>
                  {overnight && <p className="mt-2 text-sm font-medium text-[#061625]/80">Night {index + 1} · {overnight}</p>}
                </div>
                <p className="max-w-prose leading-relaxed text-[#061625]/85">{copy}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="sailing-notes" className="bg-[#F8F7F4]">
          <div className={`${container} py-12 md:py-16`}>
            <h2 id="sailing-notes" className={sectionHeading}>What can change on the water</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2 md:gap-12">
              <div>
                <h3 className="text-lg font-semibold">Passages and overnight stops</h3>
                <p className="mt-2 max-w-prose leading-relaxed text-[#061625]/85">This sample assumes a crewed sailing yacht suited to the shallow Exuma banks. Wind, sea state, tide and yacht draft affect passage times and overnight options. Your skipper may motor, change the order of stops or skip a cay to find shelter and protect the Nassau return.</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold">Park and marina access</h3>
                <p className="mt-2 max-w-prose leading-relaxed text-[#061625]/85">The crew checks mooring availability, park rules and local access. Swimming, grotto visits and tender trips depend on conditions on the day.</p>
                <a href="https://bnt.bs/wp-content/uploads/2021/12/BNT-Quick-Guide-th-ECLSP.pdf" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D85F2D]">Read the Bahamas National Trust park guide</a>
              </div>
            </div>
          </div>
        </section>

        <section id="enquire" aria-labelledby="plan-charter" className="scroll-mt-24 bg-[#061625] text-white">
          <div className={`${container} py-12 md:py-16`}>
            <h2 id="plan-charter" className={sectionHeading}>Plan your Bahamas charter</h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-white/90">Share your dates, group size and the cays you’d most like to visit. MCC can suggest suitable yachts and confirm boarding, disembarkation and any yacht-specific minimum stay before you book.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild className={primaryPill}>
                <Link href={proposal}>Request your yacht proposal <ArrowRight aria-hidden="true" /></Link>
              </Button>
              <Button asChild className={secondaryPill}>
                <Link href={fleet}>Browse Bahamas yachts</Link>
              </Button>
            </div>
            <Link href="/destinations/bahamas" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE9739]">Explore the Bahamas destination guide</Link>
          </div>
        </section>
      </article>
      <Footer />
    </>
  );
}
