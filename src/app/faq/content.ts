type Answer = {
  question: string;
  answer: string;
  link?: { href: string; label: string };
};

type Topic = {
  id: string;
  title: string;
  answers: Answer[];
};

export const faqTopics: Topic[] = [
  {
    id: "charter-types",
    title: "Charter types",
    answers: [
      {
        question: "What is a crewed yacht charter?",
        answer: "You reserve a private yacht for your group. The captain navigates and runs the vessel, and a fully crewed arrangement typically includes onboard meal service. Ask who will be on board and which meals, drinks and services are included in your quote.",
      },
      {
        question: "What is a bareboat charter, and do I need a licence?",
        answer: "On a bareboat charter your group operates the yacht. Operators review the skipper’s experience, and some destinations or operators require specific qualifications. Share your sailing résumé and any certificates before committing so the operator can confirm what they require.",
        link: { href: "/training", label: "Explore sailing training" },
      },
      {
        question: "How does a cabin charter work?",
        answer: "You book a cabin on a scheduled sailing and share the yacht with other guests. The crew sails the yacht, so sailing experience is generally unnecessary. Ask about the group size, cabin arrangement and what your departure includes.",
        link: { href: "/bvi-cabin-charter", label: "See BVI cabin charters" },
      },
      {
        question: "How do I choose the right yacht?",
        answer: "Start with your sailing experience, group size, cabin needs, cruising area, dates and budget. Tell us what matters on board, such as separate beds or snorkeling gear, so we can help you compare suitable yachts.",
      },
    ],
  },
  {
    id: "costs-and-inclusions",
    title: "Costs and inclusions",
    answers: [
      {
        question: "What does an all-inclusive yacht charter cover?",
        answer: "Caribbean all-inclusive rates often cover the crew, meals aboard, a standard bar and use of the yacht’s leisure equipment. Premium drinks, certain shore or marina expenses and gratuities may be separate. Half-board offers cover fewer onboard meals, so check your proposal for the meal plan and exclusions.",
      },
      {
        question: "What is an advance provisioning allowance (APA)?",
        answer: "Some yachts quote a base rate plus an allowance to cover operating expenses during the charter. Depending on the agreement, the captain can draw from it for items such as fuel, provisions and dockage. The captain accounts for the spending, and you settle any balance or receive unused funds back under the agreement.",
      },
      {
        question: "What affects the charter price?",
        answer: "Yacht size, guest count, cruising area, dates and trip length all affect the price. Holidays may carry higher rates or different minimum stays. Check the quoted currency and whether the rate covers the whole yacht or a cabin, and confirm any applicable taxes, cruising fees or permits with your broker.",
        link: { href: "/bvi-yacht-charter-cost", label: "Read the BVI charter cost guide" },
      },
      {
        question: "How do crew gratuities work?",
        answer: "Guests generally tip at their discretion. Set aside room in your budget if you plan to tip, and ask your charter broker about local practice and whether gratuity is included in your quote.",
      },
      {
        question: "What costs should I check for on a bareboat?",
        answer: "Ask the operator about fuel, water, cleaning, deposits or damage waivers, and optional equipment such as paddleboards or snorkeling gear. Your operator’s checkout instructions will also say what you need to refill or return.",
      },
      {
        question: "Are meals and drinks included on cabin charters?",
        answer: "Inclusions depend on the departure. Confirm which meals and beverages come with your booking and whether you can bring anything aboard. Share food allergies or dietary requirements early so the operator can confirm what the crew can accommodate.",
      },
    ],
  },
  {
    id: "life-on-board",
    title: "Life on board",
    answers: [
      {
        question: "Can I bring children on a yacht charter?",
        answer: "Many yachts welcome families, subject to the yacht or operator’s age and supervision requirements. Share each child’s age when you enquire and ask about cabin layouts and suitable safety equipment. For cabin charters, confirm that your chosen departure can take children.",
      },
      {
        question: "What can we do on board and ashore?",
        answer: "Depending on the boat and the route, you might spend your days swimming, snorkeling, kayaking or visiting villages and beaches. Check which water toys your yacht carries and what shore activities fit the itinerary.",
      },
      {
        question: "Can the itinerary change during the trip?",
        answer: "The captain may adjust a crewed or cabin sailing around weather and sea conditions. On a bareboat charter, you can usually adapt your plans within the operator’s cruising limits and return schedule.",
      },
      {
        question: "What should I pack for a yacht charter?",
        answer: "Pack lightly and use soft-sided bags that fit into cabin storage. Ask which towels and equipment the yacht supplies, then pack for the activities and shore stops you’ve planned.",
      },
      {
        question: "Can I bring provisions on a bareboat charter?",
        answer: "Bareboat guests generally organise their own food and drinks and can prepare meals in the galley. Confirm the yacht’s galley equipment and any provisioning arrangements with the charter base before arrival.",
      },
      {
        question: "Can we plan a celebration aboard?",
        answer: "Tell your broker about the occasion, the group size and any special requests. They can confirm which yacht or cabin departure can accommodate your plans and how that might affect the price.",
      },
    ],
  },
  {
    id: "booking-and-travel",
    title: "Booking and travel",
    answers: [
      {
        question: "When is the best time to charter in the Caribbean?",
        answer: "Conditions, availability and pricing vary by cruising area and time of year. Winter and holiday weeks can follow different pricing schedules. Tell us which dates are flexible so we can help you compare them.",
        link: { href: "/best-time-bvi-yacht-charter", label: "Read the BVI timing guide" },
      },
      {
        question: "Can I book for fewer than seven nights or board the night before?",
        answer: "Some yachts offer shorter stays or a paid sleep-aboard, depending on dates and turnover schedules. Ask before making travel plans. The agreement sets your final boarding and disembarkation times.",
      },
      {
        question: "What should I confirm before booking flights?",
        answer: "Check your embarkation and return marinas, boarding and disembarkation times, and any transfers with your broker. Confirm the travel documents and destination requirements for your route before arranging your flights.",
      },
      {
        question: "How do I book, and when are payments due?",
        answer: "Send your dates, group details and preferred destination so we can help you shortlist yachts. Once you choose, check the written agreement and invoice for what secures the reservation, the payment schedule and the cancellation terms. These depend on the yacht or operator.",
        link: {
          href: "https://www.mycaribbeancharters.com/booking-process/",
          label: "Read the booking guide",
        },
      },
      {
        question: "What if I need to cancel? Should I consider travel insurance?",
        answer: "Review the cancellation terms for your specific charter before you sign. Consider travel insurance for risks such as flight delays, and read the policy to understand what it covers alongside your charter agreement.",
      },
    ],
  },
];
