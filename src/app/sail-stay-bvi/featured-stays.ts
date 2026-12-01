import { aquanimity } from "@/lib/managed-yachts";

type StayPhoto = { src: string; label: string; alt: string };

export type FeaturedStay = {
  id: string;
  name: string;
  kind: "yacht" | "villa";
  href: string;
  photos: readonly [StayPhoto, ...StayPhoto[]];
  specs: readonly string[];
  description: string;
  fit: string;
};

const mcc = "https://www.mycaribbeancharters.com";
const images = "/images/sail-stay";

export const featuredYachts: readonly FeaturedStay[] = [
  {
    id: "songbird",
    name: "Songbird",
    kind: "yacht",
    href: `${mcc}/?mc_sail_stay=songbird`,
    photos: [
      { src: `${images}/songbird.webp`, label: "Exterior", alt: "Songbird catamaran at anchor in turquoise water" },
      { src: `${images}/quick-view/songbird-flybridge.webp`, label: "Flybridge", alt: "Open seating and deck space on Songbird’s flybridge" },
      { src: `${images}/quick-view/songbird-salon.webp`, label: "Salon", alt: "Songbird’s indoor salon with seating and a galley" },
      { src: `${images}/quick-view/songbird-cabin.webp`, label: "Guest cabin", alt: "A guest cabin aboard Songbird" },
    ],
    specs: ["57′ Catamaran", "2022", "Up to 10 Guests", "5 Cabins", "Captain, Chef & Bosun"],
    description: "Songbird is a Royal Cape sailing catamaran with five guest cabins and generous indoor and outdoor space. The upper deck and salon give guests places to gather between sails.",
    fit: "Songbird publishes a five-night minimum. Pair a longer sailing leg with three or four nights in a BVI villa, or ask MCC to suggest a yacht for fewer nights aboard.",
  },
  {
    id: "ad-astra-5-4",
    name: "AD ASTRA 5.4",
    kind: "yacht",
    href: `${mcc}/managed-yachts/ad-astra-5-4/`,
    photos: [
      { src: `${images}/ad-astra.webp`, label: "Exterior", alt: "AD ASTRA 5.4 sailing with black sails in the British Virgin Islands" },
      { src: `${images}/quick-view/ad-astra-flybridge.webp`, label: "Flybridge", alt: "Seating on the open upper deck of AD ASTRA 5.4" },
      { src: `${images}/quick-view/ad-astra-salon.webp`, label: "Salon", alt: "AD ASTRA 5.4’s indoor salon and dining area" },
      { src: `${images}/quick-view/ad-astra-cabin.webp`, label: "Guest cabin", alt: "A guest cabin aboard AD ASTRA 5.4" },
    ],
    specs: ["Bali 5.4 Catamaran", "2020", "Up to 10 Guests", "5 Cabins", "2 Crew"],
    description: "This Bali 5.4 has five queen guest cabins and an open indoor-outdoor layout. The solid forward lounge and flybridge offer separate places to relax underway or at anchor.",
    fit: "AD ASTRA 5.4 publishes a five-night minimum. Add three or four villa nights before or after a longer yacht charter, or ask about another yacht for a shorter sailing leg.",
  },
  {
    id: "aquanimity",
    name: aquanimity.name,
    kind: "yacht",
    href: "/managed-yachts/aquanimity",
    photos: [
      { src: `${images}/aquanimity.webp`, label: "Exterior", alt: aquanimity.heroImageAlt },
      { src: `${images}/quick-view/aquanimity-flybridge.webp`, label: "Flybridge", alt: "Aquanimity’s flybridge seating area" },
      { src: `${images}/quick-view/aquanimity-salon.webp`, label: "Salon", alt: "Aquanimity’s indoor salon with seating and galley" },
      { src: `${images}/quick-view/aquanimity-cabin.webp`, label: "Guest cabin", alt: "Private en-suite guest cabin aboard Aquanimity" },
    ],
    specs: ["Dufour 48 Catamaran", "2021", "Up to 8 Guests", "4 Cabins", "2 Crew"],
    description: aquanimity.summary,
    fit: "Ask about pairing three or four nights aboard with time at a villa. The yacht’s own pricing guide lists shorter charters subject to availability. MCC can confirm the minimum for your dates and the cabin arrangement for your group.",
  },
];

export const featuredVillas: readonly FeaturedStay[] = [
  {
    id: "nanny-cay-condo",
    name: "Nanny Cay Condo",
    kind: "villa",
    href: `${mcc}/?mc_sail_stay=nanny-cay-condo`,
    photos: [
      { src: `${images}/nanny-cay.webp`, label: "Nanny Cay Marina", alt: "Aerial view of Nanny Cay Marina and its beaches on Tortola" },
      { src: `${images}/quick-view/nanny-cay-living.webp`, label: "Living room", alt: "Living room at Nanny Cay Condo" },
      { src: `${images}/quick-view/nanny-cay-kitchen.webp`, label: "Kitchen", alt: "Equipped kitchen at Nanny Cay Condo" },
      { src: `${images}/quick-view/nanny-cay-bedroom.webp`, label: "Bedroom", alt: "King bedroom at Nanny Cay Condo" },
    ],
    specs: ["2 Bedrooms", "2 Bathrooms", "Resort Pool Access", "Tortola"],
    description: "This renovated marina condo has a full kitchen, a king bedroom and a second bedroom with a double and twin bunk. Guests can use the resort pool and walk to restaurants, shops and the beach at Nanny Cay.",
    fit: "A convenient Tortola base for three or four nights around your yacht charter. The marina setting makes it easy to keep the shore portion relaxed and close to dining and provisions.",
  },
  {
    id: "frenchmans-paradise",
    name: "Frenchmans Paradise",
    kind: "villa",
    href: `${mcc}/?mc_sail_stay=frenchmans-paradise`,
    photos: [
      { src: `${images}/frenchmans.webp`, label: "Villa exterior", alt: "Frenchmans Paradise villa above the coast on Frenchman’s Cay" },
      { src: `${images}/quick-view/frenchmans-pool.webp`, label: "Infinity pool", alt: "Infinity pool overlooking the water at Frenchmans Paradise" },
      { src: `${images}/quick-view/frenchmans-living.webp`, label: "Living area", alt: "Frenchmans Paradise living room with a vaulted ceiling" },
      { src: `${images}/quick-view/frenchmans-bedroom.webp`, label: "Guest suite", alt: "Guest bedroom at Frenchmans Paradise" },
    ],
    specs: ["4 Bedrooms", "3.5 Bathrooms", "Up to 8 Guests", "Infinity Pool", "Frenchman’s Cay"],
    description: "This four-bedroom villa overlooks Soper’s Hole Marina from a gated community. An infinity pool and an outdoor dining terrace face the water, and the bunk room gives families another sleeping option.",
    fit: "Ask about three or four villa nights near Soper’s Hole, especially if your sailing starts or ends in Tortola’s West End. MCC can coordinate the transfer around your yacht itinerary.",
  },
  {
    id: "island-spice",
    name: "Island Spice",
    kind: "villa",
    href: `${mcc}/?mc_sail_stay=island-spice`,
    photos: [
      { src: `${images}/island-spice.webp`, label: "Villa exterior", alt: "Island Spice villa and its ocean view in Virgin Gorda" },
      { src: `${images}/quick-view/island-spice-pool.webp`, label: "Pool", alt: "Island Spice pool surrounded by tropical gardens" },
      { src: `${images}/quick-view/island-spice-living.webp`, label: "Great room", alt: "Island Spice great room with large windows facing the sea" },
      { src: `${images}/quick-view/island-spice-bedroom.webp`, label: "Bedroom suite", alt: "Ocean-view bedroom suite at Island Spice" },
    ],
    specs: ["2 Bedrooms", "2 Bathrooms", "Up to 4 Guests", "Private Pool", "Virgin Gorda"],
    description: "Two matching bedroom suites open to a shaded deck above the sea in Nail Bay. The villa has its own pool, and Mountain Trunk Beach is a short walk or drive away.",
    fit: "Consider three or four nights ashore for two couples or a small family. MCC can plan the yacht-to-villa transfer around your sailing route and the group’s travel dates.",
  },
];
