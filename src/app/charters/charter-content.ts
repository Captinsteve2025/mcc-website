import type { CharterStyleSlug } from "@/lib/charter-styles";

interface CharterContent {
  imagePosition: string;
  headline: string;
  introduction: string;
  highlights: { title: string; description: string }[];
  destinations: { name: string; slug: string; description: string }[];
  faqs: { question: string; answer: string }[];
  enquiry: string;
  related?: { label: string; href: string }[];
}

export const charterContent: Record<Exclude<CharterStyleSlug, "sail-stay">, CharterContent> = {
  luxury: {
    imagePosition: "50% 46%",
    headline: "A private yacht, arranged around you",
    introduction:
      "Choose a superyacht or large catamaran with the space, amenities and service your group wants. Start with the way you like to travel, from quiet mornings at anchor to long lunches ashore, then choose a yacht and cruising area to suit.",
    highlights: [
      { title: "Space for your group", description: "Compare cabin layouts, outdoor dining areas and shaded decks for time together and time apart." },
      { title: "Service on board", description: "Discuss menus, celebrations and daily routines with the crew before you arrive." },
      { title: "A route with room to linger", description: "Build in time for beach stops, waterfront dining and the anchorages you want to wake up in." },
    ],
    destinations: [
      { name: "St Martin", slug: "st-martin", description: "Marinas, French Caribbean dining and a mix of beach stops." },
      { name: "The Bahamas", slug: "bahamas", description: "Shallow turquoise banks and quiet anchorages in the Exumas." },
    ],
    faqs: [
      { question: "What is included in the charter rate?", answer: "It depends on the yacht and its charter terms. Some yachts quote a base rate plus expenses such as fuel, food and dockage. An advance provisioning allowance (APA) may cover those expenses. Ask for a quote that shows inclusions, extras and applicable taxes." },
      { question: "Can we plan a celebration on board?", answer: "Yes, subject to the yacht’s capacity and charter terms. Share the occasion, guest count and any dining or entertainment plans early so we can match you with a suitable yacht." },
    ],
    enquiry: "Tell us your preferred dates, guest count and the features you want on board so we can narrow down the right yachts.",
  },
  crewed: {
    imagePosition: "50% 46%",
    headline: "Your captain charts the course. Your chef sets the table.",
    introduction:
      "Settle into a private yacht while your crew handles sailing, meals and the day-to-day planning. Share your preferences before departure, then spend your time snorkeling, heading ashore or staying on deck for another swim.",
    highlights: [
      { title: "A captain who knows the islands", description: "Plan your days with a captain who can suggest sheltered bays and adjust the route with the weather." },
      { title: "Meals shaped around your group", description: "Share dietary needs and favorite dishes so the chef can plan menus for your stay." },
      { title: "Time in and on the water", description: "Ask which yachts carry the gear you want, from snorkel equipment and paddleboards to other water toys." },
    ],
    destinations: [
      { name: "British Virgin Islands", slug: "british-virgin-islands", description: "Short hops between sheltered bays, island bars and snorkeling stops." },
      { name: "U.S. Virgin Islands", slug: "us-virgin-islands", description: "Swim off St. John and explore its beaches and national park." },
    ],
    faqs: [
      { question: "What does all-inclusive usually cover?", answer: "On many crewed Caribbean charters, the rate includes the yacht, crew, meals, standard drinks and use of the yacht’s equipment. Confirm the details for your yacht, including any additional charges for gratuity, premium requests, dockage or taxes." },
      { question: "Do guests need sailing experience?", answer: "No sailing experience is required for a fully crewed charter. The captain is responsible for operating the yacht." },
    ],
    enquiry: "Share your dates, group size and the islands you’d like to visit. We’ll use those details to suggest yachts and crews.",
    related: [
      { label: "Explore Aquanimity", href: "/managed-yachts/aquanimity" },
      { label: "Explore ATLAS", href: "/managed-yachts/atlas" },
    ],
  },
  bareboat: {
    imagePosition: "50% 48%",
    headline: "Take the helm and set your own pace",
    introduction:
      "For experienced skippers, a bareboat charter gives your group control of the route and the daily schedule. Choose a yacht you’re confident handling, then plan passages and overnight stops around the cruising area, conditions and crew.",
    highlights: [
      { title: "A yacht you know how to handle", description: "Choose a layout and size that work for both your crew and your experience docking and maneuvering." },
      { title: "Time to plan your provisions", description: "Allow for groceries, fuel and water, and check what equipment the charter base provides." },
      { title: "Routes within your experience", description: "Ask about cruising-area limits, protected moorings and any checkout requirements before setting your itinerary." },
    ],
    destinations: [
      { name: "British Virgin Islands", slug: "british-virgin-islands", description: "Short passages and well-known mooring areas for an island-hopping itinerary." },
      { name: "The Grenadines", slug: "grenadines", description: "Trade-wind sailing and reef-fringed anchorages for confident crews." },
    ],
    faqs: [
      { question: "What qualifications do I need to skipper?", answer: "Requirements vary by operator, boat and cruising area. Expect to submit a sailing résumé, and check whether a license, certification or practical checkout is required before booking." },
      { question: "What costs should I allow for beyond the yacht rate?", answer: "Ask about fuel, provisions, mooring and marina fees, insurance or damage waivers, and any local taxes or permits. Your quote should explain the deposit and which extras are optional." },
    ],
    enquiry: "Share your sailing experience, dates, group size and preferred cruising area. We can help you work out what the operator will require.",
    related: [
      { label: "Explore sailing training", href: "/training" },
      { label: "Read the skipper requirements guide", href: "/training/articles/skipper-certification-requirements" },
    ],
  },
};
