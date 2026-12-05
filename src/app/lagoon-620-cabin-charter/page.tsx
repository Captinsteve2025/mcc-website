import type { Metadata } from "next";
import { CabinCharterDetail } from "@/components/cabin-charter/CabinCharterDetail";
import { lagoon620 } from "../bvi-cabin-charter/yachts";

const title = "Lagoon 620 Cabin Charter | BVI By-the-Cabin Sailing";
const description = "Explore a Lagoon 620 cabin charter in the British Virgin Islands, with shared crewed sailing, scheduled departures and a private-cabin yacht experience.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.mycaribbeancharters.com/lagoon-620-cabin-charter/" },
  openGraph: { title, description, type: "website", siteName: "My Caribbean Charters" },
};

const slides = [
  { src: "/images/lagoon-cabin/under-sail-detail.webp", label: "Under sail", alt: "Lagoon 620 catamaran sailing across blue water", credit: "Photo by Nicolas Claris" },
  { src: "/images/lagoon-cabin/deck.webp", label: "Deck", alt: "Cushioned deck lounge shaded by a canopy" },
  { src: "/images/lagoon-cabin/cabin.webp", label: "Private cabin", alt: "Double berth with bedside lighting and timber cabinetry" },
  { src: "/images/lagoon-cabin/galley.webp", label: "Galley", alt: "Lagoon 620 galley with an island counter and panoramic windows" },
  { src: "/images/lagoon-cabin/saloon.webp", label: "Saloon", alt: "Lagoon 620 saloon with dining and lounge seating opening onto the cockpit" },
  { src: "/images/lagoon-cabin/deck-plan.webp", label: "Deck plan", alt: "Lagoon 620 deck plan with three guest cabins in each hull and a central galley and saloon", fit: "contain" },
  { videoId: "KQPjirCuDA0", label: "Yacht Walkthrough", poster: "/images/lagoon-cabin/under-sail-detail.webp" },
] as const;

const exclusions = [
  "Cancellation insurance and private insurance",
  "Premium beverage requests",
  "Harbour and dockage fees for guest-requested stops",
  "Transfers between the airport and charter base",
  "Personal expenses",
  "Crew gratuity, with 15–20% of the total charter fee suggested",
];

export default function LagoonCabinCharterPage() {
  return <CabinCharterDetail
    yacht={lagoon620}
    slides={slides}
    boardingNote="This Lagoon 620 itinerary boards at Scrub Island Marina. Confirm your boarding time with MCC before arranging transfers."
    boarding="Board at Scrub Island Marina on Saturday at 6 pm. Meet the crew, settle into your cabin and have dinner aboard."
    disembarkation="Return to Scrub Island Marina on Saturday for disembarkation at 9 am."
    yachtSpecs="2018 Lagoon 620 · 62 ft · 6 cabins"
    rateGuide="Published seasonal rates are US$7,400 per cabin in high season and US$7,200 in low season, based on two guests sharing. Confirm the price and availability for your dates with MCC."
    exclusions={exclusions}
  />;
}
