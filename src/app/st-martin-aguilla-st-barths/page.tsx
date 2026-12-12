export const dynamic = 'force-dynamic';

import { Header } from "@/components/Header";
import { CharterConcierge } from "@/components/concierge/CharterConcierge";
import { Footer } from "@/components/Footer";
import { RelatedCharterLinks } from "@/components/RelatedCharterLinks";
import { ChevronRight, Anchor, Wind, Sun, Calendar, Clock } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { StMartinFeaturedYachts } from "@/app/destinations/st-martin/StMartinFeaturedYachts";
import type { Metadata } from "next";
import { proposalPath } from "@/lib/charter-enquiry-fields";

const title = "St Martin, Anguilla & St Barths Yacht Charters";
const description = "Plan a crewed yacht charter through St Martin, Anguilla and St Barths. Compare cruising stops and ask MCC to tailor the itinerary.";
const path = "/st-martin-aguilla-st-barths";
const canonical = `https://www.mycaribbeancharters.com${path}`;
const proposalHref = `${proposalPath}?destination=st-martin&origin=%2Fst-martin-aguilla-st-barths%2F#enquire`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, type: "website", siteName: "My Caribbean Charters" },
};

const highlights = [
  {
    icon: Anchor,
    title: "Two Nations, One Island",
    description: "French St. Martin and Dutch Sint Maarten offer distinct cultures and experiences"
  },
  {
    icon: Wind,
    title: "Culinary Capital",
    description: "Over 300 restaurants make this the gastronomic heart of the Caribbean"
  },
  {
    icon: Sun,
    title: "Island Hopping Hub",
    description: "Perfect base for exploring Anguilla, St. Barths, and surrounding islands"
  },
];

const anchorages = [
  {
    name: "Marigot, French Side",
    image: "/images/st-martin/marigot.webp",
    description: "Charming French harbor town with open-air markets and bistros"
  },
  {
    name: "Philipsburg, Dutch Side",
    image: "/images/st-martin/philipsburg.webp",
    description: "Duty-free shopping, casinos, and the famous Maho Beach"
  },
  {
    name: "Anguilla",
    image: "/images/st-martin/anguilla.webp",
    description: "Short sail to pristine beaches and world-class resorts"
  },
  {
    name: "St. Barthélemy",
    image: "/images/st-martin/gustavia.webp",
    description: "Glamorous French island with designer boutiques and gourmet dining"
  },
  {
    name: "Tintamarre Island",
    image: "/images/st-martin/tintamarre-illustrative.webp",
    imageCaption: "Illustrative anchorage photo",
    description: "Uninhabited nature reserve with pristine snorkeling"
  },
  {
    name: "Pinel Island",
    image: "/images/st-martin/pinel.webp",
    description: "Idyllic beach paradise just off the French coast"
  },
];

const itinerary = [
  { day: 1, location: "Simpson Bay to Marigot", distance: "6 nm", description: "Explore French side, enjoy waterfront dining and local markets" },
  { day: 2, location: "Marigot to Anguilla", distance: "8 nm", description: "Sail to Anguilla, beach time at Shoal Bay, upscale dining" },
  { day: 3, location: "Anguilla to St. Barths", distance: "18 nm", description: "Cross to glamorous Gustavia, explore boutiques and harbor" },
  { day: 4, location: "St. Barths Exploration", distance: "5 nm", description: "Beach hop around St. Barths, Shell Beach, Colombier" },
  { day: 5, location: "St. Barths to Tintamarre", distance: "12 nm", description: "Return toward St. Martin, anchor at uninhabited Tintamarre" },
  { day: 6, location: "Tintamarre to Pinel Island", distance: "4 nm", description: "Snorkeling and beach barbecue at Pinel Island" },
  { day: 7, location: "Pinel to Simpson Bay", distance: "8 nm", description: "Final sail along coast, watch planes at Maho Beach" },
];

const seasons = [
  {
    name: "High Season",
    months: "December - April",
    weather: "77-84°F, low humidity, consistent trade winds",

    recommendation: "Book well in advance for holidays"
  },
  {
    name: "Shoulder Season",
    months: "May - June, November",
    weather: "80-86°F, brief showers, good sailing",

    recommendation: "Great value, fewer crowds"
  },
  {
    name: "Summer Season",
    months: "July - October",
    weather: "82-88°F, afternoon showers possible",

    recommendation: "Budget-friendly, monitor weather"
  },
];

const faqs = [
  {
    question: "What is the difference between French and Dutch sides?",
    answer: "French St. Martin offers European charm, gourmet dining, and clothing-optional beaches. Dutch Sint Maarten has casinos, duty-free shopping, and more nightlife."
  },
  {
    question: "Do I need a passport for St. Martin?",
    answer: "Ask MCC to confirm the entry documents and clearance requirements for each island on your itinerary."
  },
  {
    question: "Can I visit St. Barths on a day trip?",
    answer: "Absolutely! St. Barths is only 15 nautical miles away, making it perfect for a day sail or overnight stay."
  },
  {
    question: "What is St. Martin known for?",
    answer: "St. Martin is famous for its incredible dining scene (300+ restaurants), Maho Beach where planes land overhead, and its dual French-Dutch culture."
  },
  {
    question: "Is St. Martin good for beginners?",
    answer: "Yes! The waters are relatively calm, distances between islands are short, and there are plenty of protected anchorages."
  },
];

export default function StMartinDestinationPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="relative isolate flex min-h-[480px] items-end bg-[#061625] pt-28">
        <div className="container relative mx-auto px-4 pb-16">
          <div className="max-w-4xl">
            <p className="text-[#EE9739] uppercase tracking-[0.3em] text-sm font-medium mb-4">Caribbean Destination</p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-normal italic text-white mb-4">
              St Martin, Anguilla &amp; St Barths
            </h1>
            <p className="text-xl md:text-2xl text-white/90 font-display italic mb-8">
              A charter route through French and Dutch St Martin, Anguilla and St Barths
            </p>


            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <Link
                href="/charter-yachts?destination=st-martin"
                className="inline-flex items-center gap-2 bg-[#EE9739] hover:bg-[#EA6F33] text-[#061625] px-6 py-3 rounded-full font-medium transition-all duration-300"
              >
                View Charter Yachts
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href={proposalHref}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-full font-medium transition-all duration-300 border border-white/30"
              >
                Get Expert Advice
              </Link>
              <CharterConcierge destination="st-martin" />
            </div>
          </div>
        </div>
      </section>

      {/* Introduction Section */}
      <section className="py-16 md:py-24 bg-[#f8f7f4]">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-normal italic text-[#061625] mb-6">
              Why Charter from St. Martin?
            </h2>
            <p className="text-lg text-[#061625]/70 leading-relaxed">
              St. Martin is the smallest island in the world shared by two nations - France and the Netherlands.
              This unique dual heritage creates an incredible fusion of cultures, cuisines, and experiences.
              As the culinary capital of the Caribbean with over 300 restaurants, and a perfect hub for
              island hopping to Anguilla, St. Barths, and beyond, St. Martin offers the ultimate charter base.
            </p>
          </div>

          {/* Highlights Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {highlights.map((highlight, index) => (
              <div key={index} className="text-center p-8 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <div className="w-16 h-16 rounded-full bg-[#061625] flex items-center justify-center mx-auto mb-5">
                  <highlight.icon className="w-8 h-8 text-[#EE9739]" />
                </div>
                <h3 className="font-display text-xl font-normal italic text-[#061625] mb-3">
                  {highlight.title}
                </h3>
                <p className="text-[#061625]/60 text-sm leading-relaxed">
                  {highlight.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Anchorages Section */}
      <section className="py-16 md:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-sm uppercase tracking-[0.3em] text-[#EE9739] mb-4 font-medium">Must-Visit Destinations</p>
            <h2 className="font-display text-3xl md:text-4xl font-normal italic text-[#061625] mb-4">
              Top Anchorages & Experiences
            </h2>
            <p className="text-[#061625]/70 max-w-2xl mx-auto">
              Explore two cultures on one island, plus nearby gems
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {anchorages.map((spot) => (
              <div key={spot.name} className="rounded-xl border border-[#061625]/10 bg-[#F8F7F4] p-6">
                <figure className="mb-4">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
                    <Image src={spot.image} alt={spot.imageCaption ?? spot.name} fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover" />
                  </div>
                  {spot.imageCaption && <figcaption className="mt-2 text-sm text-[#061625]/75">{spot.imageCaption}</figcaption>}
                </figure>
                <h3 className="mb-2 font-display text-xl font-normal italic text-[#061625]">{spot.name}</h3>
                <p className="text-sm leading-relaxed text-[#061625]/80">{spot.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Yachts Section */}
      <section aria-labelledby="st-martin-featured-yachts" className="py-16 md:py-24 bg-[#f8f7f4]">
        <div className="container mx-auto px-4">
          <div className="mb-8 text-center">
            <h2 id="st-martin-featured-yachts" className="mb-4 font-display text-3xl font-normal italic text-[#061625] md:text-4xl">Featured Yachts in the Caribbean Leewards</h2>
            <p className="mx-auto max-w-2xl text-[#061625]/80">Browse yachts by their published cruising areas. Ask MCC to confirm which yachts operate on your chosen dates.</p>
          </div>

          <Suspense fallback={<p className="mb-10 text-center text-[#061625]/75">Loading yacht listings…</p>}>
            <StMartinFeaturedYachts />
          </Suspense>

          <div className="text-center">
            <Link
              href="/charter-yachts?destination=st-martin"
              className="inline-flex items-center gap-2 bg-[#061625] hover:bg-[#0a2540] text-white px-8 py-4 rounded-full font-medium transition-all duration-300"
            >
              View All St. Martin Yachts
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Sample Itinerary Section */}
      <section className="py-16 md:py-24 bg-[#061625]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-sm uppercase tracking-[0.3em] text-[#EE9739] mb-4 font-medium">Plan Your Journey</p>
            <h2 className="font-display text-3xl md:text-4xl font-normal italic text-white mb-4">
              7-Day Sample Itinerary
            </h2>
            <p className="text-white/70 max-w-2xl mx-auto">
              Explore St. Martin, Anguilla, and St. Barths in one incredible week
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            {itinerary.map((day, index) => (
              <div key={index} className="flex gap-6 mb-6 last:mb-0">
                <div className="flex-shrink-0 w-16 h-16 rounded-full bg-[#EE9739] flex items-center justify-center">
                  <span className="font-display text-xl italic text-white">Day {day.day}</span>
                </div>
                <div className="flex-1 bg-white/5 backdrop-blur-sm rounded-xl p-5 border border-white/10">
                  <div className="flex flex-wrap items-center gap-4 mb-2">
                    <h3 className="font-display text-lg font-normal italic text-white">
                      {day.location}
                    </h3>
                    <span className="text-[#EE9739] text-sm flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {day.distance}
                    </span>
                  </div>
                  <p className="text-white/70 text-sm">{day.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Best Time to Visit Section */}
      <section className="py-16 md:py-24 bg-[#f8f7f4]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-sm uppercase tracking-[0.3em] text-[#EE9739] mb-4 font-medium">When to Go</p>
            <h2 className="font-display text-3xl md:text-4xl font-normal italic text-[#061625] mb-4">
              Best Time to Visit
            </h2>
            <p className="text-[#061625]/70 max-w-2xl mx-auto">
              St. Martin enjoys excellent weather year-round
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {seasons.map((season, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="font-display text-xl font-normal italic text-[#061625] mb-2">
                  {season.name}
                </h3>
                <p className="text-[#EE9739] font-medium text-sm mb-4">{season.months}</p>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-2">
                    <Sun className="w-4 h-4 text-[#061625]/40 mt-0.5" />
                    <span className="text-[#061625]/70">{season.weather}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-[#061625]/40 mt-0.5" />
                    <span className="text-[#061625]/70">{season.recommendation}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 md:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-sm uppercase tracking-[0.3em] text-[#EE9739] mb-4 font-medium">Common Questions</p>
            <h2 className="font-display text-3xl md:text-4xl font-normal italic text-[#061625] mb-4">
              St. Martin Charter FAQs
            </h2>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-[#f8f7f4] rounded-xl p-6">
                <h3 className="font-display text-lg font-normal italic text-[#061625] mb-3">
                  {faq.question}
                </h3>
                <p className="text-[#061625]/70 text-sm leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RelatedCharterLinks path={path} className="container mx-auto border-t border-[#061625]/15 px-4 py-10 md:py-14" />

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-[#061625]" id="enquire">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-[#EE9739] mb-4 font-medium">Ready to Explore?</p>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-normal italic text-white mb-6">
            Plan Your St. Martin Adventure
          </h2>
          <p className="text-white/70 text-lg max-w-2xl mx-auto mb-8">
            Experience the best of French and Dutch Caribbean culture.
            Let our experts create your perfect island-hopping itinerary.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/charter-yachts?destination=st-martin"
              className="inline-flex items-center gap-2 bg-[#EE9739] hover:bg-[#EA6F33] text-[#061625] px-8 py-4 rounded-full font-medium text-lg transition-all duration-300"
            >
              Browse St. Martin Yachts
              <ChevronRight className="w-5 h-5" />
            </Link>
            <Link
              href={proposalHref}
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-8 py-4 rounded-full font-medium text-lg transition-all duration-300 border border-white/30"
            >
              Contact Our Experts
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
