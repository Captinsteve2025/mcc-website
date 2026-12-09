import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { proposalPath, type CruisingArea } from "@/lib/charter-enquiry-fields";
import { days } from "./itinerary";

const canonical = "https://www.mycaribbeancharters.com/the-best-caribbean-yacht-charter-itineraries-for-families";
const heading = "7-Day BVI Yacht Charter Itinerary for Families";
const title = `${heading} | MCC`;
const description = "Plan a seven-day family yacht charter from Tortola to Norman Island, Cooper Island, Virgin Gorda, Anegada weather permitting, and Jost Van Dyke.";
const socialImage = "https://www.mycaribbeancharters.com/wp-content/uploads/2026/02/Yacht-Charter-Itineraries-for-Families-scaled.png";
const author = "Andrea González";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: {
    type: "article",
    url: canonical,
    siteName: "My Caribbean Charters",
    title,
    description,
    images: [socialImage],
  },
  twitter: { card: "summary_large_image", title, description, images: [socialImage] },
};

const destination: CruisingArea = "british-virgin-islands";
const enquiryHref = `${proposalPath}?destination=${destination}#enquire`;
const container = "mx-auto max-w-6xl px-4 sm:px-6 lg:px-8";
const sectionTitle = "font-display text-3xl font-normal italic md:text-4xl";
const routeLink = "inline-flex min-h-11 items-center justify-center rounded-md px-3 py-2 text-sm font-medium hover:bg-[#F8F7F4] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#061625]";
const primaryButton = "min-h-12 text-[#061625] focus-visible:ring-offset-[#061625]";
const relatedLinks = [
  { href: "/destinations/british-virgin-islands", label: "Explore British Virgin Islands yacht charters" },
  { href: "/best-time-bvi-yacht-charter", label: "Find the best time to charter in the BVI" },
  { href: "/bvi-yacht-charter-cost", label: "Budget for a BVI yacht charter" },
];

export default function SevenDayBviItineraryPage() {
  return (
    <>
      <Header />
      <article aria-labelledby="itinerary-title" className="bg-white text-[#061625]">
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: heading,
            description,
            mainEntityOfPage: canonical,
            image: socialImage,
            author: { "@type": "Person", name: author },
            publisher: { "@type": "Organization", name: "My Caribbean Charters" },
          })}
        </script>

        <header className="relative isolate flex min-h-[36rem] items-end overflow-hidden bg-[#061625] text-white lg:min-h-[39rem]">
          <Image
            src="/images/sail-stay/hero.webp"
            alt="The rocky pinnacles of The Indians rising above blue water between sailing yachts"
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-[62%_center]"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061625] via-[#061625]/75 to-[#061625]/35 sm:bg-gradient-to-r sm:from-[#061625]/95 sm:via-[#061625]/75 sm:to-[#061625]/30" />
          <div className={`${container} w-full pb-11 pt-28 sm:pb-16 lg:pb-20`}>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#EE9739]">British Virgin Islands</p>
            <h1 id="itinerary-title" className="mt-3 max-w-3xl font-display text-4xl font-normal italic leading-tight md:text-5xl lg:text-6xl">{heading}</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
              Seven days and six nights on a private crewed yacht, with cave snorkeling, beach days and time to spare. Board and return in Tortola.
            </p>
            <p className="mt-4 text-sm text-white/85">By {author}, My Caribbean Charters</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className={primaryButton}>
                <Link href={enquiryHref}>Plan my BVI charter <ArrowRight aria-hidden="true" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-white/50 bg-[#061625]/35 text-white hover:bg-white hover:text-[#061625] focus-visible:ring-offset-[#061625]">
                <a href="#day-by-day">See the seven days <ArrowDown aria-hidden="true" /></a>
              </Button>
            </div>
          </div>
        </header>

        <section aria-labelledby="route-heading" className={`${container} grid gap-8 py-12 md:grid-cols-2 md:items-center lg:gap-16 lg:py-20`}>
          <div>
            <h2 id="route-heading" className={sectionTitle}>The route at a glance</h2>
            <p className="mt-4 leading-relaxed">
              Start with shorter hops through the Sir Francis Drake Channel, then sail via Virgin Gorda to Anegada if conditions allow. Take the westbound leg to Little Jost and Jost Van Dyke before returning to Tortola.
            </p>
            <p className="mt-3 leading-relaxed">
              Your broker will confirm the marina and boarding times for your yacht. Your captain adjusts the sample route for weather, mooring availability and your family’s pace.
            </p>
            <nav aria-label="Jump to an itinerary day" className="mt-5">
              <ol className="flex flex-wrap gap-2">
                {days.map((day, index) => (
                  <li key={day.id}>
                    <a className={`border border-[#061625]/15 ${routeLink}`} href={`#${day.id}`}>
                      {index + 1}. {day.stop}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
          <figure className="overflow-hidden rounded-xl border border-[#061625]/10 bg-[#F8F7F4]">
            <Image
              src="/images/ipanema-cabin/bvi-map.webp"
              alt="Map of the British Virgin Islands showing Tortola, Norman Island, Cooper Island, Virgin Gorda, Anegada and Jost Van Dyke"
              width={612}
              height={407}
              sizes="(min-width: 1152px) 512px, (min-width: 768px) 46vw, calc(100vw - 32px)"
              className="h-auto w-full"
            />
            <figcaption className="px-4 py-3 text-sm">British Virgin Islands overview map</figcaption>
          </figure>
        </section>

        <section id="day-by-day" aria-labelledby="days-heading" className="scroll-mt-24 bg-[#F8F7F4] py-12 lg:py-20">
          <div className={container}>
            <h2 id="days-heading" className={sectionTitle}>Your day-by-day itinerary</h2>
            <ol aria-label="Seven-day sailing route" className="mt-7 grid gap-5 sm:mt-9 sm:gap-6">
              {days.map((day, index) => (
                <li id={day.id} key={day.id} className="grid scroll-mt-24 overflow-hidden rounded-xl border border-[#061625]/10 bg-white md:grid-cols-[2fr_3fr]">
                  <div className="relative aspect-[16/10] md:aspect-auto md:min-h-64">
                    <Image
                      src={day.image}
                      alt={day.alt}
                      fill
                      unoptimized={"preOptimized" in day && day.preOptimized}
                      sizes="(min-width: 1152px) 435px, (min-width: 768px) 38vw, (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)"
                      className="object-cover"
                    />
                  </div>
                  <div className="self-center p-5 sm:p-7 lg:p-9">
                    <p className="text-xs font-semibold uppercase tracking-widest">Day {index + 1}</p>
                    <h3 className="mt-2 font-display text-2xl font-normal italic lg:text-3xl">{day.title}</h3>
                    <p className="mt-3 leading-relaxed">{day.description}</p>
                    {"alternative" in day && (
                      <p className="mt-4 rounded-md border-l-4 border-[#EE9739] bg-[#F8F7F4] px-4 py-3 text-sm leading-relaxed">
                        <strong>North Sound alternative.</strong> {day.alternative}
                      </p>
                    )}
                    {"overnight" in day && (
                      <p className="mt-4 text-sm"><strong>Sample overnight</strong> · {day.overnight}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="planning-heading" className={`${container} py-12 lg:py-20`}>
          <h2 id="planning-heading" className={sectionTitle}>Practical tips for sailing with children</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <div className="rounded-xl bg-[#F8F7F4] p-5 sm:p-6">
              <h3 className="font-display text-xl">Tell the crew who’s coming</h3>
              <p className="mt-2 leading-relaxed">Share children’s ages, swimming confidence, dietary needs and any mobility concerns before choosing a yacht. Confirm child-sized life jackets, cabin layouts and boarding arrangements.</p>
            </div>
            <div className="rounded-xl bg-[#F8F7F4] p-5 sm:p-6">
              <h3 className="font-display text-xl">Pack for the boat</h3>
              <p className="mt-2 leading-relaxed">Bring soft bags, sun protection, water shoes and a few familiar snacks. Cards, books or drawing supplies are handy on the longer sailing days.</p>
            </div>
            <div className="rounded-xl bg-[#F8F7F4] p-5 sm:p-6">
              <h3 className="font-display text-xl">Leave the afternoons flexible</h3>
              <p className="mt-2 leading-relaxed">Let everyone choose one thing they’d like to do. Keep room for naps, deck time or a beach stop, and follow your crew’s advice on swimming, landing and water toys.</p>
            </div>
          </div>
          <nav aria-label="More BVI charter planning" className="mt-6 border-t border-[#061625]/15 pt-3">
            <ul className="flex flex-wrap gap-x-2">
              {relatedLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className={`${routeLink} justify-start gap-2 px-2 underline underline-offset-4`}>
                    <span>{label}</span><ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </section>

        <section aria-labelledby="enquiry-heading" className="bg-[#061625] text-white">
          <div className={`${container} flex flex-wrap items-center justify-between gap-6 py-10 lg:py-14`}>
            <div className="max-w-xl">
              <h2 id="enquiry-heading" className={sectionTitle}>Plan a week around your family</h2>
              <p className="mt-3 leading-relaxed text-white/90">Tell us your dates, who’s travelling and which stops you’d like to make. MCC can help match you with a yacht and crew and shape the itinerary around your group.</p>
            </div>
            <Button asChild size="lg" className={primaryButton}>
              <Link href={enquiryHref}>Request a BVI proposal <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>
        </section>
      </article>
      <Footer />
    </>
  );
}
