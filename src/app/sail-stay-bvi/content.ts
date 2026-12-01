const photos = "/images/sail-stay";
const norman = { image: `${photos}/norman.webp`, alt: "Clear water and a rocky shoreline seen from a boat near Norman Island" };
const anegada = { image: `${photos}/anegada.webp`, alt: "White-sand beach and thatched roofs on Anegada" };
const northSound = { image: `${photos}/north-sound.webp`, alt: "Waterfront deck at Bitter End Yacht Club" };
const jost = { image: `${photos}/jost.webp`, alt: "Boats anchored in White Bay, Jost Van Dyke" };
export const villaPhoto = { image: `${photos}/villa.webp`, alt: "Private villa pool overlooking the British Virgin Islands" };

export const sailHighlights = [
  {
    name: "Norman Island",
    category: "Dining & Nightlife",
    ...norman,
    description: "Dine beachfront at Pirates Bight Restaurant, then tender over for a lively evening aboard the legendary Willy T floating bar.",
  },
  {
    name: "The Indians & The Caves",
    category: "Snorkeling",
    image: `${photos}/snorkeling.webp`,
    alt: "Two guests preparing to swim from the back of a boat beside rocky caves",
    description: "Drop anchor at two of the BVI’s most iconic snorkel sites—exploring sunlit sea caves and vibrant coral pinnacles.",
  },
  {
    name: "Anegada",
    category: "Secluded Beaches",
    ...anegada,
    description: "Escape to Anegada’s endless white-sand beaches, flat coral landscape, and laid-back island rhythm, with optional lobster dining ashore.",
  },
  {
    name: "North Sound",
    category: "Resort Vibes & Views",
    ...northSound,
    description: "Pull into North Sound to visit the world-renowned Bitter End Yacht Club and Saba Rock for waterfront dining, live entertainment, and panoramic views.",
  },
  {
    name: "Jost Van Dyke",
    category: "Iconic Beach Bars",
    ...jost,
    description: "Sip a Painkiller on the sand at the Soggy Dollar Bar, dance under the stars at Foxy’s, and unwind at Tamarind Bar.",
  },
];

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
    ...villaPhoto,
    phase: "ashore",
    description: "Spend the day exploring Tortola at your own pace. Cane Garden Bay is an easy choice for swimming, beach time and casual dining, while your MCC itinerary can also include other beaches, restaurants and island experiences according to your interests.",
    highlights: ["Tortola", "Swimming", "Casual Dining"],
  },
  {
    shortName: "Smuggler’s Cove",
    name: "Smuggler’s Cove",
    ...villaPhoto,
    phase: "ashore",
    description: "Make the most of your final full day in the BVI with a relaxed visit to Smuggler’s Cove or another favorite Tortola beach. Keep the day unhurried, enjoy the water and return to your villa for a final evening overlooking the islands.",
    highlights: ["Smuggler’s Cove", "Beach Time", "Evening at the Villa"],
  },
  {
    shortName: "Departure",
    name: "Departure",
    ...villaPhoto,
    phase: "ashore",
    description: "Enjoy a final morning at the villa before check-out. Your departure transfer can be coordinated to the appropriate ferry terminal or airport based on your onward travel arrangements.",
    highlights: ["Villa Check-Out", "Coordinated Transfer"],
  },
] as const;
