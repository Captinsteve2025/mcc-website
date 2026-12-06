import { Anchor, Compass, Crown, Users } from "lucide-react";

export const charterStyles = [
  {
    name: "Luxury Yachts",
    slug: "luxury",
    tagline: "Ultimate Elegance",
    description: "Explore Caribbean superyachts and large catamarans with private crew, generous deck space, and itineraries tailored to your group.",
    image: "/images/luxury-yacht-superyacht.webp",
    icon: Crown,
    features: ["Superyachts", "5-Star Service", "Exclusive Destinations", "Bespoke Experiences"],
    color: "#c9a962",
  },
  {
    name: "Crewed Charters",
    slug: "crewed",
    tagline: "All-Inclusive Luxury",
    description: "Settle into a private yacht with a professional captain and chef. Enjoy meals on board and a route shaped around your group.",
    image: "/images/crewed-charter-catamaran.webp",
    icon: Users,
    features: ["Captain & Chef", "Onboard Dining", "Flexible Itinerary", "Water Toys"],
    color: "#EE9739",
  },
  {
    name: "Sail & Stay Experiences",
    slug: "sail-stay",
    tagline: "Sea Meets Shore",
    description: "Split your Caribbean trip between a yacht and a villa or resort, with time to explore by sea and settle in ashore.",
    image: "/images/sail-stay-villa.jpg",
    icon: Compass,
    features: ["Yacht + Villa", "Island Hopping", "Beach Resorts", "Flexible Itinerary"],
    color: "#6bb5a2",
  },
  {
    name: "Bareboat Charters",
    slug: "bareboat",
    tagline: "Captain Your Adventure",
    description: "For experienced skippers, a bareboat charter gives you the helm and the freedom to plan your own Caribbean sailing itinerary.",
    image: "/images/bareboat-catamaran.webp",
    icon: Anchor,
    features: ["Full Independence", "Flexible Itinerary", "Cost Effective", "Sailing Freedom"],
    color: "#5a9fd4",
  },
] as const;

export type CharterStyleSlug = (typeof charterStyles)[number]["slug"];

export function charterStyleHref(slug: CharterStyleSlug) {
  return `/charters/${slug}`;
}
