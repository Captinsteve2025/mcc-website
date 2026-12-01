import type { Metadata } from "next";
import { CabinCharterDetail } from "@/components/cabin-charter/CabinCharterDetail";
import { ipanema58 } from "../bvi-cabin-charter/yachts";

const title = "Ipanema 58 Cabin Charter | BVI By-the-Cabin Sailing";
const description = "Explore an Ipanema 58 cabin charter in the British Virgin Islands, with shared crewed sailing, scheduled departures and a private-cabin yacht experience.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.mycaribbeancharters.com/ipanema-58-cabin-charter/" },
  openGraph: { title, description, type: "website", siteName: "My Caribbean Charters" },
};

const slides = [
  { src: "/images/ipanema-cabin/at-anchor.webp", label: "At anchor", alt: "A sailing catamaran anchored beside a sandy tropical beach" },
  { src: "/images/ipanema-cabin/deck.webp", label: "Deck", alt: "Overhead view of the Ipanema 58 deck and bow trampolines" },
  { src: "/images/ipanema-cabin/cabin.webp", label: "Private cabin", alt: "Double cabin with timber storage and a sea-view window" },
  { src: "/images/ipanema-cabin/guest-cabin.webp", label: "Guest cabin", alt: "Double berth with fresh linens and bedside reading lights" },
  { src: "/images/ipanema-cabin/saloon.webp", label: "Saloon", alt: "Panoramic windows across the saloon and galley" },
  { src: "/images/ipanema-cabin/cockpit-detail.webp", label: "Cockpit", alt: "Covered cockpit with a dining table and lounge seating overlooking the beach" },
  { videoId: "uN67fcT5uEo", label: "Yacht Walkthrough", poster: "/images/ipanema-cabin/cockpit-detail.webp", start: 28 },
  { src: "/images/ipanema-cabin/table.webp", label: "Table setting", alt: "Outdoor table set for a meal beside the water" },
  { src: "/images/ipanema-cabin/dining.webp", label: "Dining aboard", alt: "Guests sharing a meal aboard a charter catamaran" },
] as const;

export default function IpanemaCabinCharterPage() {
  return <CabinCharterDetail
    yacht={ipanema58}
    slides={slides}
    boardingNote="Use this guide for departures that board at Scrub Island. Some Ipanema sailings board at Soper’s Hole Marina, so check your departure before planning transfers."
  />;
}
