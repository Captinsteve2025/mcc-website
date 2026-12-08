export const dynamic = 'force-dynamic';

import { Header } from "@/components/Header";
import { CharterConcierge } from "@/components/concierge/CharterConcierge";
import { Footer } from "@/components/Footer";
import { ChevronRight, Anchor, Wind, Sun, Calendar, Clock } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { proposalPath } from "@/lib/charter-enquiry-fields";

const title = "St Vincent & the Grenadines Yacht Charters";
const description = "Plan a St Vincent and the Grenadines yacht charter, from Bequia and Mayreau to the protected waters of the Tobago Cays.";
const canonical = "https://www.mycaribbeancharters.com/st-vincent-the-grenadines";
const proposalHref = `${proposalPath}?destination=grenadines&origin=%2Fst-vincent-the-grenadines%2F#enquire`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, type: "website", siteName: "My Caribbean Charters", images: [{ url: new URL("/images/charter-blog/88824d2c23804b9efa1a.webp", canonical).href, alt: "Underwater view in the Tobago Cays" }] },
};

const highlights = [
  {
    icon: Anchor,
    title: "32 Unspoiled Islands",
    description: "A chain of pristine islands stretching from St. Vincent to Grenada"
  },
  {
    icon: Wind,
    title: "Off the Beaten Path",
    description: "Authentic Caribbean without the crowds - the way the islands used to be"
  },
  {
    icon: Sun,
    title: "World-Class Diving",
    description: "Tobago Cays Marine Park offers some of the best snorkeling in the Caribbean"
  },
];

const anchorages = [
  {
    name: "Tobago Cays",

    description: "Protected marine park with sea turtles, pristine reefs, and deserted beaches"
  },
  {
    name: "Bequia",

    description: "Charming island with boat-building heritage, great restaurants, and friendly locals"
  },
  {
    name: "Mustique",

    description: "Private island playground of celebrities with Basil&apos;s Bar and beautiful beaches"
  },
  {
    name: "Mayreau",

    description: "Smallest inhabited Grenadine with stunning Salt Whistle Bay"
  },
  {
    name: "Union Island",

    description: "Dramatic peaks, kiteboarding paradise, and gateway to the Tobago Cays"
  },
  {
    name: "Petit St. Vincent",

    description: "Exclusive private island resort with pristine beaches and ultimate privacy"
  },
];

const itinerary = [
  { day: 1, location: "St. Vincent to Bequia", distance: "9 nm", description: "Depart Kingstown, sail to Admiralty Bay, explore charming Port Elizabeth" },
  { day: 2, location: "Bequia to Mustique", distance: "8 nm", description: "Sail to glamorous Mustique, sundowner at Basil&apos;s Bar" },
  { day: 3, location: "Mustique to Canouan", distance: "12 nm", description: "Beautiful anchorage at Canouan, beach time and snorkeling" },
  { day: 4, location: "Canouan to Tobago Cays", distance: "8 nm", description: "Arrive at spectacular Tobago Cays Marine Park, swim with turtles" },
  { day: 5, location: "Tobago Cays", distance: "2 nm", description: "Full day exploring the marine park, snorkeling, and beach barbecue" },
  { day: 6, location: "Tobago Cays to Mayreau", distance: "3 nm", description: "Short sail to Salt Whistle Bay, one of the Caribbean's most beautiful beaches" },
  { day: 7, location: "Mayreau to Union Island", distance: "5 nm", description: "Final sail to Clifton Harbour, explore before returning or extending" },
];

const seasons = [
  {
    name: "High Season",
    months: "December - April",
    weather: "75-85°F, dry, consistent trade winds 15-20 knots",

    recommendation: "Best conditions, book 6+ months ahead"
  },
  {
    name: "Shoulder Season",
    months: "May - June, November",
    weather: "80-88°F, occasional showers, good winds",

    recommendation: "Excellent value, great sailing"
  },
  {
    name: "Summer Season",
    months: "July - October",
    weather: "82-90°F, more rain, variable winds",

    recommendation: "Budget-friendly, hurricane awareness"
  },
];

const faqs = [
  {
    question: "Where are the Grenadines located?",
    answer: "The Grenadines are a chain of 32 islands stretching between St. Vincent in the north and Grenada in the south, in the southern Caribbean."
  },
  {
    question: "What makes the Tobago Cays special?",
    answer: "Tobago Cays Marine Park is a protected area with crystal-clear waters, sea turtles, pristine coral reefs, and five uninhabited islands surrounded by a horseshoe reef."
  },
  {
    question: "Can I visit Mustique?",
    answer: "Yes! While Mustique is a private island, yachts can anchor and visitors can enjoy the beach, swim, and visit the famous Basil&apos;s Bar."
  },
  {
    question: "Do I need a passport for the Grenadines?",
    answer: "Ask MCC about current entry requirements for your itinerary, especially when crossing into Grenada."
  },
  {
    question: "Is the Grenadines good for beginners?",
    answer: "The Grenadines offer excellent sailing with consistent trade winds and relatively short passages between islands, suitable for various skill levels."
  },
];

export default function GrenadinesDestinationPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="relative isolate flex min-h-[480px] items-end bg-[#061625] pt-28">
        <Image src="/images/charter-blog/88824d2c23804b9efa1a.webp" alt="Underwater view in the Tobago Cays" fill sizes="100vw" priority className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061625] via-[#061625]/65 to-[#061625]/35" />
        <div className="container relative mx-auto px-4 pb-16">
          <div className="max-w-4xl">
            <p className="text-[#EE9739] uppercase tracking-[0.3em] text-sm font-medium mb-4">Caribbean Destination</p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-normal italic text-white mb-4">
              St Vincent &amp; the Grenadines
            </h1>
            <p className="text-xl md:text-2xl text-white/90 font-display italic mb-8">
              Unspoiled Caribbean Paradise - 32 Islands of Pure Beauty
            </p>


            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <Link
                href="/charter-yachts?destination=grenadines"
                className="inline-flex items-center gap-2 bg-[#EE9739] hover:bg-[#EA6F33] text-[#061625] px-6 py-3 rounded-full font-medium transition-all duration-300"
              >
                Browse Charter Yachts
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href={proposalHref}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-full font-medium transition-all duration-300 border border-white/30"
              >
                Get Expert Advice
              </Link>
              <CharterConcierge destination="grenadines" />
            </div>
          </div>
        </div>
      </section>

      {/* Introduction Section */}
      <section className="py-16 md:py-24 bg-[#f8f7f4]">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-normal italic text-[#061625] mb-6">
              Why Charter in the Grenadines?
            </h2>
            <p className="text-lg text-[#061625]/70 leading-relaxed">
              The Grenadines offer the Caribbean of your dreams - unspoiled islands, empty beaches,
              crystal-clear waters, and authentic local culture. From the world-famous Tobago Cays Marine Park
              where you swim with sea turtles, to glamorous Mustique and charming Bequia, each island offers
              a unique experience. This is off-the-beaten-path sailing at its finest.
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
              From marine parks to private islands, discover Grenadine magic
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {anchorages.map((spot) => (
              <div key={spot.name} className="rounded-xl border border-[#061625]/10 bg-[#F8F7F4] p-6">
                <h3 className="mb-2 font-display text-xl font-normal italic text-[#061625]">{spot.name}</h3>
                <p className="text-sm leading-relaxed text-[#061625]/80">{spot.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Best Boats Section */}
      <section className="py-16 md:py-24 bg-[#f8f7f4]">
        <div className="container mx-auto px-4">
          <div className="mb-8 text-center">
            <h2 className="mb-4 font-display text-3xl font-normal italic text-[#061625] md:text-4xl">Find a charter yacht</h2>
            <p className="mx-auto max-w-2xl text-[#061625]/80">Browse yachts by their published cruising areas. Ask MCC to confirm which yachts operate on your chosen dates.</p>
          </div>

          <div className="text-center">
            <Link
              href="/charter-yachts?destination=grenadines"
              className="inline-flex items-center gap-2 bg-[#061625] hover:bg-[#0a2540] text-white px-8 py-4 rounded-full font-medium transition-all duration-300"
            >
              View All Grenadines Yachts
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
              A classic route through the heart of the Grenadines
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
              The Grenadines enjoy excellent trade winds and warm weather year-round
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
              Grenadines Charter FAQs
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

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-[#061625]" id="enquire">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-[#EE9739] mb-4 font-medium">Ready to Explore?</p>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-normal italic text-white mb-6">
            Plan Your Grenadines Adventure
          </h2>
          <p className="text-white/70 text-lg max-w-2xl mx-auto mb-8">
            Discover the unspoiled Caribbean of your dreams. From the Tobago Cays to Mustique,
            let our experts craft your perfect island-hopping itinerary.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/charter-yachts?destination=grenadines"
              className="inline-flex items-center gap-2 bg-[#EE9739] hover:bg-[#EA6F33] text-[#061625] px-8 py-4 rounded-full font-medium text-lg transition-all duration-300"
            >
              Browse Grenadines Yachts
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
