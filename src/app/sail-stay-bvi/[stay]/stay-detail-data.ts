import { aquanimityCrew } from "@/lib/managed-yachts";
import { featuredVillas, featuredYachts, type FeaturedStay } from "../featured-stays";

type Fact = { label: string; value: string };
type Crew = { name: string; role: string; bio: string; photo?: string; photoAlt?: string };
type StayInfo = {
  location: string;
  rate: string;
  ratePeriod: string;
  rateNote: string;
  termsHref?: string;
  facts: readonly Fact[];
  crew?: readonly Crew[];
  additionalPhotos: readonly [filename: string, caption: string][];
};

const info: Readonly<Partial<Record<string, StayInfo>>> = {
  songbird: {
    location: "Private Yacht Charter · British Virgin Islands",
    rate: "From $31,000",
    ratePeriod: "USD per week",
    rateNote: "The $31,000 weekly rate is a starting point. Songbird has a published five-night minimum, and MCC will quote the eligible yacht nights and villa nights separately for your dates.",
    termsHref: "https://www.cirojourneys.com/fleet/songbird",
    facts: [
      { label: "Length", value: "57 ft (17.37 m)" },
      { label: "Guest accommodation", value: "5 cabins for up to 10 guests" },
      { label: "Cruising speed", value: "8 knots" },
      { label: "Draft", value: "5 ft" },
      { label: "Published minimum", value: "5 nights" },
    ],
    crew: [
      { name: "Andy Roddick", role: "Captain", bio: "Andy holds a USCG 50 Ton Master credential and brings years of sailing and liveaboard experience to the charter.", photo: "/images/sail-stay/full-view/songbird-andy.webp", photoAlt: "Andy Roddick" },
      { name: "Sherri Roddick", role: "Chef", bio: "Sherri’s approach to cooking draws on her wellness background, fresh ingredients and the guests’ preferences.", photo: "/images/sail-stay/full-view/songbird-sherri.webp", photoAlt: "Sherri Roddick" },
      { name: "Asher Roddick", role: "Bosun", bio: "Asher grew up aboard and assists the crew with day-to-day operations, watersports and time on the water.", photo: "/images/sail-stay/full-view/songbird-asher.webp", photoAlt: "Asher Roddick" },
    ],
    additionalPhotos: [
      ["songbird-aerial.webp", "Aerial view of Songbird"],
      ["songbird-galley.webp", "Galley and indoor dining"],
      ["songbird-dining-lounge.webp", "Indoor dining lounge"],
      ["songbird-outdoor-lounge.webp", "Covered outdoor lounge"],
      ["songbird-guest-seating.webp", "Outdoor guest seating"],
      ["songbird-deck-seating.webp", "Deck seating"],
    ],
  },
  "ad-astra-5-4": {
    location: "Private Yacht Charter · British Virgin Islands",
    rate: "From $32,000",
    ratePeriod: "USD per week",
    rateNote: "AD ASTRA 5.4 has a published five-night minimum. MCC will confirm short-charter adjustments, inclusions and villa rates for your dates.",
    termsHref: "https://app.centralyachtagent.com/b/qEbk54Hk0I/crn/6a082e23ce6b8709506e0234",
    facts: [
      { label: "Guest accommodation", value: "5 queen cabins for up to 10 guests" },
      { label: "Outdoor spaces", value: "Solid forward lounge and flybridge" },
      { label: "Water toys", value: "Snorkeling gear, underwater scooters, paddleboard, wakeboard and floating dock" },
      { label: "Published minimum", value: "5 nights" },
    ],
    crew: [
      { name: "Julle Gylling", role: "Captain", bio: "Julle leads the sailing and itinerary. He and Anna have shared a life on the water for more than 12 years.", photo: "/images/sail-stay/full-view/ad-astra-captain-julle.webp", photoAlt: "Julle Gylling" },
      { name: "Anna Komninou", role: "Chef / First Mate", bio: "Anna prepares menus that combine fresh island ingredients with international influences and adapts dishes to guest preferences.", photo: "/images/sail-stay/full-view/ad-astra-chef-anna.webp", photoAlt: "Anna Komninou" },
    ],
    additionalPhotos: [
      ["ad-astra-under-sail.webp", "AD ASTRA 5.4 under sail"],
      ["ad-astra-forward-lounge.webp", "Forward lounge"],
      ["ad-astra-twin-seating.webp", "Salon seating"],
      ["ad-astra-second-cabin.webp", "Guest suite"],
    ],
  },
  aquanimity: {
    location: "Private Yacht Charter · British Virgin Islands",
    rate: "From $24,600",
    ratePeriod: "USD per week",
    rateNote: "Aquanimity’s own guide lists shorter charters from three nights, subject to availability. MCC will confirm the minimum, adjusted yacht rate and villa pricing for your dates.",
    termsHref: "https://sailaquanimity.com/yacht-charter-pricing/",
    facts: [
      { label: "Model", value: "2021 Dufour 48" },
      { label: "Guest accommodation", value: "4 guest cabins for up to 8 guests" },
      { label: "Crew", value: "Captain and chef / first mate" },
      { label: "Charter area", value: "British Virgin Islands" },
    ],
    crew: aquanimityCrew,
    additionalPhotos: [
      ["aquanimity-under-sail.webp", "Aquanimity sailing in the BVI"],
      ["aquanimity-cockpit.webp", "Cockpit dining"],
      ["aquanimity-aft-cabin.webp", "Aft guest cabin"],
    ],
  },
  "nanny-cay-condo": {
    location: "Nanny Cay Marina · Tortola",
    rate: "$2,800–$3,675",
    ratePeriod: "USD per week",
    rateNote: "The published weekly range varies by season and guest count. Ask MCC for your three- or four-night villa quote and applicable fees.",
    facts: [
      { label: "Bedrooms", value: "King bedroom and double/twin bunk room" },
      { label: "Bathrooms", value: "2" },
      { label: "Pool", value: "Shared resort pool" },
      { label: "On site", value: "Full kitchen, Wi-Fi, parking and marina dining nearby" },
    ],
    additionalPhotos: [
      ["nanny-cay-bunk-room.webp", "Bunk room"],
      ["nanny-cay-second-bedroom.webp", "Bedroom view"],
    ],
  },
  "frenchmans-paradise": {
    location: "Frenchman’s Cay · Tortola’s West End",
    rate: "$6,500–$12,950",
    ratePeriod: "USD per week",
    rateNote: "The published weekly range varies by season and guest count. Ask MCC to confirm the price and minimum stay for your selected dates.",
    facts: [
      { label: "Bedrooms", value: "2 kings, 1 queen, and a double/twin bunk" },
      { label: "Bathrooms", value: "3.5" },
      { label: "Outdoor living", value: "Infinity pool, dining terrace, barbecue and pizza oven" },
      { label: "Setting", value: "Gated community overlooking Soper’s Hole Marina" },
    ],
    additionalPhotos: [
      ["frenchmans-terrace.webp", "Terrace overlooking Soper’s Hole"],
      ["frenchmans-aerial.webp", "Aerial view of Frenchmans Paradise"],
      ["frenchmans-suite.webp", "Bedroom suite"],
    ],
  },
  "island-spice": {
    location: "Nail Bay · Virgin Gorda",
    rate: "$4,200–$6,300",
    ratePeriod: "USD per week",
    rateNote: "The published weekly range varies by season and guest count. Ask MCC to confirm pricing for shorter stays and the transfer to Virgin Gorda.",
    facts: [
      { label: "Bedrooms", value: "2 bedroom suites for up to 4 guests" },
      { label: "Bathrooms", value: "2" },
      { label: "Outdoor living", value: "Private pool, shaded dining deck and hammock" },
      { label: "Nearest beach", value: "Mountain Trunk Beach" },
    ],
    additionalPhotos: [
      ["island-spice-terrace.webp", "Shaded ocean-view dining terrace"],
      ["island-spice-garden.webp", "Garden and villa exterior"],
      ["island-spice-second-suite.webp", "Second bedroom suite"],
    ],
  },
};

export const stays = [...featuredYachts, ...featuredVillas];

export function getStayDetail(slug: string): { item: FeaturedStay; info: StayInfo; photos: readonly FeaturedStay["photos"][number][] } | undefined {
  const item = stays.find(stay => stay.id === slug);
  const details = info[slug];
  if (!item || !details) return;
  const [cover, second, third, fourth] = item.photos;
  const photos = item.kind === "villa" && third && fourth
    ? [cover, second, fourth, third]
    : [...item.photos];
  return {
    item,
    info: details,
    photos: [
      ...photos,
      ...details.additionalPhotos.map(([file, caption]) => ({
        src: `/images/sail-stay/full-view/${file}`, label: caption, alt: `${caption} · ${item.name}`,
      })),
    ],
  };
}
