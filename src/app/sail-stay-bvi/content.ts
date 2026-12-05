const photos = "/images/sail-stay";
const norman = { image: `${photos}/itinerary/norman-island-caves.webp`, alt: "Clear water and the rocky caves at Norman Island seen from a boat" };
const anegada = { image: `${photos}/itinerary/anegada.jpg`, alt: "White-sand beach and thatched roofs on Anegada" };
const northSound = { image: `${photos}/north-sound.webp`, alt: "Waterfront deck at Bitter End Yacht Club" };
const jost = { image: `${photos}/itinerary/white-bay.webp`, alt: "Boats anchored in White Bay, Jost Van Dyke" };
const villaPhoto = { image: `${photos}/villa.webp`, alt: "Private villa pool overlooking the British Virgin Islands" };

export const itinerary = [
  {
    shortName: "Soper’s Hole & Norman",
    name: "Soper’s Hole Marina & Norman Island",
    ...norman,
    phase: "sea",
    description: "Begin your BVI Sail & Stay experience at Soper’s Hole Marina, where you will meet your yacht and crew. After a welcome and safety briefing, cruise toward Norman Island for your first anchorage. Enjoy a swim or snorkel before settling into island time, with dinner aboard or ashore depending on your charter style and preferences.",
    highlights: ["Welcome & Safety Briefing", "Snorkel & Swim", "Dinner Aboard or Ashore"],
  },
  {
    shortName: "Virgin Gorda & North Sound",
    name: "Virgin Gorda & North Sound",
    ...northSound,
    phase: "sea",
    description: "After breakfast, cruise toward Virgin Gorda and the North Sound, one of the BVI’s signature yachting areas. Spend the day swimming, exploring by tender or relaxing aboard. Depending on your itinerary, you may also enjoy time ashore at Bitter End Yacht Club or Saba Rock.",
    highlights: ["North Sound", "Tender Exploration", "Bitter End or Saba Rock"],
  },
  {
    shortName: "Anegada",
    name: "Anegada",
    ...anegada,
    phase: "sea",
    description: "Set sail for Anegada, the BVI’s distinctive low-lying coral island. Explore its quiet beaches, look for flamingos and enjoy the relaxed island atmosphere. Snorkeling, a local island tour and an Anegada lobster dinner can be arranged according to guest preferences, weather and availability.",
    highlights: ["Quiet Beaches", "Flamingos", "Optional Lobster Dinner"],
  },
  {
    shortName: "Jost Van Dyke",
    name: "Jost Van Dyke",
    ...jost,
    phase: "sea",
    description: "Continue to Jost Van Dyke for a day of beautiful beaches and classic BVI island culture. Spend time at White Bay, enjoy the laid-back beach bars, or explore Great Harbour. Your crew can tailor the day around swimming, watersports, dining ashore and the atmosphere your group prefers.",
    highlights: ["White Bay", "Beach Bars", "Great Harbour"],
  },
  {
    shortName: "Villa Check-In",
    name: "Villa Check-In",
    ...villaPhoto,
    phase: "ashore",
    description: "Enjoy your final morning aboard as the yacht returns toward Soper’s Hole. After disembarkation, transfer to your selected BVI villa and settle into the land portion of your stay. Unpack, relax by the pool and enjoy the privacy and comfort of your island home.",
    highlights: ["Soper’s Hole", "Villa Transfer", "Poolside Afternoon"],
  },
  {
    shortName: "Cane Garden Bay",
    name: "Cane Garden Bay",
    image: `${photos}/itinerary/cane-garden-bay.jpg`,
    alt: "Beachfront and turquoise water at Cane Garden Bay, Tortola",
    phase: "ashore",
    description: "Spend the day exploring Tortola at your own pace. Cane Garden Bay is an easy choice for swimming, beach time and casual dining, while your MCC itinerary can also include other beaches, restaurants and island experiences according to your interests.",
    highlights: ["Tortola", "Swimming", "Casual Dining"],
  },
  {
    shortName: "Smuggler’s Cove",
    name: "Smuggler’s Cove",
    image: `${photos}/itinerary/smugglers-cove.jpg`,
    alt: "Turquoise water and a sandy beach at Smuggler’s Cove, Tortola",
    phase: "ashore",
    description: "Make the most of your final full day in the BVI with a relaxed visit to Smuggler’s Cove or another favorite Tortola beach. Keep the day unhurried, enjoy the water and return to your villa for a final evening overlooking the islands.",
    highlights: ["Smuggler’s Cove", "Beach Time", "Evening at the Villa"],
  },
  {
    shortName: "Departure",
    name: "Departure",
    image: `${photos}/itinerary/sopers-hole.jpg`,
    alt: "Aerial view of boats moored in Soper’s Hole, Tortola",
    phase: "ashore",
    description: "Enjoy a final morning at the villa before check-out. Your departure transfer can be coordinated to the appropriate ferry terminal or airport based on your onward travel arrangements.",
    highlights: ["Villa Check-Out", "Coordinated Transfer"],
  },
] as const;
