import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { proposalPath } from "@/lib/charter-enquiry-fields";

const site = "https://www.mycaribbeancharters.com";
const canonicalPath = "/all-inclusive-crewed-yacht-charters-in-the-caribbean/";
const canonical = site + canonicalPath.slice(0, -1);
const title = "All-Inclusive Caribbean Crewed Yacht Charters | Browse the Fleet";
const description = "Discover crewed Caribbean yacht charters with professional captains and crews. Explore all-inclusive catamarans, private yachts and personalized island itineraries.";
const heroImage = "/images/crewed-charter-catamaran.webp";
const enquiryHref = `${proposalPath}?origin=${encodeURIComponent(canonicalPath)}#enquire`;
const featuredYachts = [
  {
    name: "Athena",
    href: "/charter-yachts/6a873c1014a03f6e63589afd",
    details: "This Lagoon sailing catamaran’s published all-inclusive charter includes a captain, a chef and freshly prepared meals. She sleeps up to 10 guests in five en-suite cabins.",
  },
  {
    name: "Adeona",
    href: "/charter-yachts/69f34bbdb5a1600bf7858714",
    details: "This 67-foot catamaran sleeps up to eight guests and publishes fully inclusive Caribbean terms for seven-night charters from December 2026 through September 2027.",
  },
];

const destinations = [
  { name: "British Virgin Islands", href: "/destinations/british-virgin-islands" },
  { name: "US Virgin Islands", href: "/us-virgin-islands" },
  { name: "Antigua", href: "/destinations/antigua" },
  { name: "St Vincent and the Grenadines", href: "/destinations/grenadines" },
  { name: "St Martin", href: "/destinations/st-martin" },
  { name: "The Bahamas and the Exumas", href: "/the-bahamas" },
];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, type: "website", images: [site + heroImage] },
};

export default function AllInclusiveCrewedYachtChartersPage() {
  return (
    <>
      <Header compact />
      <article className="bg-white text-[#061625]">
        <section className="relative isolate overflow-hidden bg-[#061625] text-white">
          <Image src={heroImage} alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[center_55%]" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#061625] via-[#061625]/85 to-[#061625]/40" />
          <div className="mx-auto max-w-6xl px-5 pb-16 pt-32 sm:px-6 md:pb-24 md:pt-40">
            <h1 className="max-w-3xl text-balance font-display text-4xl font-normal italic sm:text-5xl lg:text-6xl">
              All-Inclusive Crewed Yacht Charters in the Caribbean
            </h1>
            <p className="mt-5 max-w-xl leading-relaxed text-white/95 sm:text-lg">
              A private yacht, a professional crew and an itinerary shaped around your group. We’ll help you compare yachts and understand what each rate includes before you book.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild className="h-auto min-h-12 whitespace-normal rounded-full px-6 py-3 text-[#061625]">
                <Link href={enquiryHref}>Request a crewed yacht proposal <ArrowRight aria-hidden="true" /></Link>
              </Button>
              <Button asChild variant="outline" className="h-auto min-h-12 rounded-full border-white/70 bg-[#061625]/45 px-6 py-3 text-white hover:bg-white hover:text-[#061625]">
                <Link href="/charters/crewed#featured-crewed-yachts">Explore crewed yachts</Link>
              </Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="inclusions" className="bg-[#F8F7F4] py-14 md:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-6">
            <h2 id="inclusions" className="font-display text-3xl italic md:text-4xl">What does all-inclusive cover?</h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-[#061625]/85">
              Exact inclusions depend on the yacht and charter agreement. We confirm what your quote covers before you commit.
            </p>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <section className="rounded-2xl border border-[#061625]/15 bg-white p-6 sm:p-8">
                <h3 className="font-display text-2xl italic">Common inclusions</h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-[#061625]/85 marker:text-[#EE9739]">
                  <li>The private yacht, onboard accommodation, captain and crew</li>
                  <li>Meals, snacks and standard onboard drinks according to the yacht’s offering</li>
                  <li>Linens, towels and use of listed amenities and water toys</li>
                </ul>
              </section>
              <section className="rounded-2xl border border-[#061625]/15 bg-white p-6 sm:p-8">
                <h3 className="font-display text-2xl italic">Costs to confirm</h3>
                <p className="mt-4 leading-relaxed text-[#061625]/85">
                  Dockage, premium drinks, transfers, shore activities and crew gratuity may be additional. Ask us to walk through the inclusions and exclusions for your chosen yacht.
                </p>
                <Link href="/bvi-yacht-charter-cost" className="mt-4 inline-block font-semibold underline underline-offset-4">Read the BVI yacht charter cost guide</Link>
              </section>
            </div>
          </div>
        </section>

        <section aria-labelledby="featured-yachts" className="mx-auto max-w-6xl px-5 py-14 sm:px-6 md:py-20">
          <h2 id="featured-yachts" className="font-display text-3xl italic md:text-4xl">Compare all-inclusive crewed yachts</h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-[#061625]/85">
            These yachts publish all-inclusive charter terms. Ask us to confirm availability, inclusions and any additional costs for your itinerary.
          </p>
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {featuredYachts.map(({ name, href, details }) => (
              <li key={href} className="rounded-2xl border border-[#061625]/15 bg-[#F8F7F4] p-6 sm:p-8">
                <h3 className="font-display text-2xl italic">{name}</h3>
                <p className="mt-3 leading-relaxed text-[#061625]/85">{details}</p>
                <Link href={href} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4 focus-visible:outline-[#EE9739]">
                  View {name} <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-6 md:grid-cols-2 md:gap-14 md:py-20">
          <section aria-labelledby="itinerary">
            <h2 id="itinerary" className="font-display text-3xl italic md:text-4xl">Your yacht and itinerary</h2>
            <p className="mt-4 leading-relaxed text-[#061625]/85">
              We help families, couples and groups compare crewed catamarans, sailing yachts, power catamarans and motor yachts. Your broker matches the yacht and crew to your party, cruising area and budget.
            </p>
            <p className="mt-4 leading-relaxed text-[#061625]/85">
              Plan the route around your embarkation point, time aboard and interests. Your captain is responsible for safe routing and adapts the itinerary to the weather and local operating requirements.
            </p>
            <Link href="/managed-yachts" className="mt-5 inline-block font-semibold underline underline-offset-4">Browse our managed yacht fleet</Link>
          </section>

          <section aria-labelledby="destinations">
            <h2 id="destinations" className="font-display text-3xl italic md:text-4xl">Where to charter</h2>
            <p className="mt-4 leading-relaxed text-[#061625]/85">
              Crew schedules and cruising areas vary by season. Ask us about Anguilla, St Barths or St Lucia if they’re on your list.
            </p>
            <ul className="mt-5 grid gap-x-5 gap-y-3 sm:grid-cols-2">
              {destinations.map(({ name, href }) => (
                <li key={href}><Link href={href} className="font-medium underline underline-offset-4">{name}</Link></li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="shortlist" className="bg-[#061625] px-5 py-12 text-center text-white sm:px-6 md:py-16">
          <h2 id="shortlist" className="font-display text-3xl italic md:text-4xl">Get a shortlist for your trip</h2>
          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-white/90">
            Share your dates, destination, guest count and approximate budget. We’ll suggest yachts and explain what each quote includes.
          </p>
          <Button asChild className="mt-6 h-auto min-h-12 whitespace-normal rounded-full px-6 py-3 text-[#061625]">
            <Link href={enquiryHref}>Start your charter enquiry <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </section>
      </article>
      <Footer />
    </>
  );
}
