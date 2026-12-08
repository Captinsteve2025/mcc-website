import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { proposalPath } from "@/lib/charter-enquiry-fields";
import { destinationGuides } from "./destination-guides";

export const regionalGuides = {
  virginIslands: {
    path: "/virgin-islands",
    name: "Virgin Islands",
    title: "Virgin Islands Yacht Charters | BVI & USVI",
    description: "Compare British and US Virgin Islands yacht charters and plan where to board, which islands to visit and when to consider crossing the border.",
    heading: "British & US Virgin Islands",
    sections: [
      { heading: "Choose where to start", body: "Compare boarding in Tortola with starting in St. Thomas. Where the yacht is based and how your guests are arriving can help determine the better fit." },
      { heading: "Plan the crossing before you book", body: "A trip that visits both territories needs a yacht and crew that can operate on the proposed route. Ask MCC to confirm the ports, documents and border clearance plan for your dates." },
    ],
    children: [destinationGuides[0], destinationGuides[1]],
  },
  leewards: {
    path: "/leewards",
    name: "Leeward Islands",
    title: "Leeward Islands Yacht Charters | My Caribbean Charters",
    description: "Compare St Martin and Antigua as starting points for a Leeward Islands yacht charter, with guidance on island stops and longer passages.",
    heading: "Leeward Islands",
    sections: [
      { heading: "Choose a charter base", body: "St Martin is a starting point for routes that include Anguilla and St Barths. Around Antigua, English Harbour and Jolly Harbour offer different starting points, with Barbuda an option when conditions suit." },
      { heading: "Allow time for passages and clearance", body: "Build the itinerary around your preferred amount of time under way and ashore. Ask MCC which routes fit your dates, where the yacht can embark guests, and which border clearances apply." },
    ],
    children: [destinationGuides[2], destinationGuides[5]],
  },
  windwards: {
    path: "/windwards-islands",
    name: "Windward Islands",
    title: "Windward Islands Yacht Charters | My Caribbean Charters",
    description: "Plan a southern Caribbean yacht charter through the Windward Islands, with St Lucia, the Grenadines and Grenada as possible route choices.",
    heading: "Windward Islands",
    sections: [
      { heading: "Choose the length of your route", body: "A Grenadines charter can focus on island stops such as Bequia, Mayreau and the Tobago Cays. A longer route can extend toward St Lucia or Grenada if the yacht’s schedule and the conditions allow." },
      { heading: "Plan your arrival and departure together", body: "Ask MCC whether a return or one-way itinerary suits your group. Confirm the embarkation and disembarkation ports, connecting travel and any border requirements before booking flights." },
    ],
    children: [destinationGuides[3]],
  },
} as const;

type Region = (typeof regionalGuides)[keyof typeof regionalGuides];

export function regionalMetadata(region: Region): Metadata {
  const url = `https://www.mycaribbeancharters.com${region.path}`;
  return {
    title: region.title,
    description: region.description,
    alternates: { canonical: url },
    openGraph: { title: region.title, description: region.description, url, type: "website" },
  };
}

export function RegionalGuide({ region }: { region: Region }) {
  const proposal = `${proposalPath}?origin=${encodeURIComponent(region.path + "/")}#enquire`;
  return (
    <>
      <Header compact />
      <article data-regional-guide>
        <section className="bg-[#061625] px-5 pb-16 pt-32 text-white md:pb-24 md:pt-40">
          <div className="container mx-auto max-w-5xl">
            <Link href="/destinations" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">All charter destinations</Link>
            <h1 className="mt-3 font-display text-4xl font-normal italic md:text-6xl">{region.heading} Yacht Charters</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85">{region.description}</p>
            <Button asChild className="mt-8 min-h-11 rounded-full bg-[#EE9739] text-[#061625] hover:bg-[#EA6F33]">
              <Link href={proposal}>Ask about an itinerary <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>
        </section>
        <div className="bg-[#F8F7F4] px-5 py-14 text-[#061625] md:py-20">
          <div className="container mx-auto max-w-5xl">
            <div className="grid gap-8 md:grid-cols-2">
              {region.sections.map(({ heading, body }) => (
                <section key={heading} className="rounded-xl bg-white p-6 md:p-8">
                  <h2 className="mb-4 font-display text-2xl font-normal italic">{heading}</h2>
                  <p className="leading-relaxed text-[#061625]/80">{body}</p>
                </section>
              ))}
            </div>
            <h2 className="mb-4 mt-10 font-display text-2xl font-normal italic">Destination guides</h2>
            <ul className="space-y-2">
              {region.children.map(({ href, name }) => (
                <li key={href}><Link href={href} className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">{name} <ArrowRight className="size-4" aria-hidden="true" /></Link></li>
              ))}
            </ul>
          </div>
        </div>
      </article>
      <Footer />
    </>
  );
}
