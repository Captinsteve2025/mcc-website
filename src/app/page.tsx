import { canonicalUrl } from "@/lib/seo";
export const dynamic = 'force-dynamic';

import type { Metadata, ResolvingMetadata } from "next";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { AuthoritySection } from "@/components/AuthoritySection";
import { CharterStyles } from "@/components/CharterStyles";
import { CrewedSpecialOffers } from "./charters/CrewedSpecialOffers";
import { CharterFit } from "./_charter-fit/CharterFit";
import { ManagedFleetSection } from "./_managed-fleet/ManagedFleetSection";
import { Destinations } from "@/components/Destinations";
import { HowItWorks } from "@/components/HowItWorks";
import { Testimonials } from "@/components/Testimonials";
import { EnquiryCTA } from "@/components/EnquiryCTA";
import { Footer } from "@/components/Footer";
import { ServiceSchema } from "@/components/StructuredData";
import { CharterConcierge } from "@/components/concierge/CharterConcierge";

export async function generateMetadata(_: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  const canonical = canonicalUrl("/");
  const { openGraph } = await parent;
  return {
    metadataBase: null,
    alternates: { canonical },
    openGraph: { ...openGraph, url: canonical },
    robots: "index, follow",
  };
}

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Page-specific Structured Data */}
      <ServiceSchema
        name="Crewed Yacht Charter"
        description="Luxury crewed yacht charters in the Caribbean with professional captain and chef. All-inclusive sailing vacations in the BVI, USVI, and beyond."
        url={canonicalUrl("/charters/crewed")}
      />
      <ServiceSchema
        name="Bareboat Charter"
        description="Rent a yacht and captain it yourself. Bareboat charters available throughout the Caribbean for qualified sailors."
        url={canonicalUrl("/charters/bareboat")}
      />
      <ServiceSchema
        name="Sailing Training"
        description="ASA and NauticEd certified sailing courses in the British Virgin Islands and St. Martin. Get your bareboat charter master certification."
        url={canonicalUrl("/training")}
      />

      <Header />
      <CharterConcierge>
        <Hero />
        <CharterFit />
        <CharterStyles />
        <CrewedSpecialOffers homepage />
        <AuthoritySection />
        <ManagedFleetSection />
        <Destinations />
        <HowItWorks />
      </CharterConcierge>
      <Testimonials />
      <EnquiryCTA />
      <Footer showLogin />
    </main>
  );
}
