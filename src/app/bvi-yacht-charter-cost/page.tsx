import { CharterGuide, guideMetadata, type Guide } from "../sail-stay-bvi/CharterGuide";

const guide: Guide = {
  slug: "bvi-yacht-charter-cost",
  title: "BVI Yacht Charter Cost: What to Budget | MCC",
  description: "How much does a BVI yacht charter cost? Compare captain-only and crewed charter price ranges, inclusions, holiday rates and additional expenses.",
  heading: "How Much Does a BVI Yacht Charter Cost?",
  image: "/images/sail-stay/songbird.webp",
  intro: "Your charter budget depends on the yacht, party size, season and level of service. Use MCC’s published seven-night ranges as a starting point, then check the inclusions in your individual proposal.",
  sections: [
    {
      title: "Compare Charter Formats",
      entries: [
        { title: "Captain-only · From about $15,000", copy: "MCC’s guide lists selected captain-only catamarans from about $15,000 for seven nights, plus applicable expenses. Its published examples include Aquatic Odyssey and Sea Monkeys. This format suits groups comfortable handling their own meals and provisions.", link: { text: "Explore captain-only BVI yacht charters", href: "https://www.mycaribbeancharters.com/captain-only-yacht-charters-bvi/" } },
        { title: "Fully crewed · About $28,000–$35,000+", copy: "MCC’s guide lists selected fully crewed catamarans at about $28,000 to $35,000 or more for seven nights. Larger yachts, holiday weeks and yacht-specific expenses can increase the total. The original guide cites Saint Sophie, Athena and Ad Astra 5.4 as examples. Rates are planning estimates in USD.", link: { text: "Explore all-inclusive crewed charters", href: "https://www.mycaribbeancharters.com/all-inclusive-crewed-yacht-charters-in-the-caribbean/" } },
      ],
    },
    {
      title: "Build Your Budget",
      entries: [
        { title: "Yacht size, cabins and guest count", copy: "Yacht type, age and the number of cabins can affect the base rate. Some boats price by guest count. Compare layouts and guest capacity as well as the quoted weekly rate." },
        { title: "What a crewed rate can include", copy: "A fully crewed rate may cover accommodation, captain and crew, meals, a standard ship’s bar, yacht operating expenses and onboard water toys. Ask for the inclusions for your particular yacht before comparing." },
        { title: "Extras and holiday rates", copy: "Depending on the agreement, provisions, optional chef services, cruising fees, dockage, transfers, fuel, taxes or gratuities may be extra. Christmas and New Year charters may also have higher rates or minimum stays." },
        { title: "Budgeting for Sail + Stay", copy: "The guide’s rates are for yacht charters. Request a tailored proposal for your chosen length aboard, then compare villa nights and transfer costs with the charter team." },
      ],
    },
  ],
  related: { text: "Explore the best times to charter", href: "/best-time-bvi-yacht-charter" },
};

export const metadata = guideMetadata(guide);

export default function CharterCostGuidePage() {
  return <CharterGuide guide={guide} />;
}
