import { CharterGuide, guideMetadata, type Guide } from "../sail-stay-bvi/CharterGuide";

const guide: Guide = {
  slug: "best-time-bvi-yacht-charter",
  title: "Best Time to Charter a Yacht in the BVI | MCC",
  description: "Discover the best time for a BVI yacht charter, including peak winter weeks, spring, summer, holiday demand, weather planning and when to book.",
  heading: "Best Time to Charter a Yacht in the BVI",
  image: "/images/sail-stay/jost.webp",
  intro: "Choose your charter dates around the sailing conditions, atmosphere and pace your group wants. Season, yacht availability and budget can all shape the decision.",
  sections: [
    {
      title: "Compare the Seasons",
      entries: [
        { title: "December–March · Peak season", copy: "Winter is one of the most popular times to charter in the BVI. Christmas and New Year draw strong demand, and some yachts apply holiday rates or minimum stays. Book earlier for more choice in yachts and cabin layouts." },
        { title: "April–May · Shoulder season", copy: "Spring offers warm conditions at a different pace from the peak winter weeks. Late April and May mark a seasonal shift in the trade winds.", link: { text: "Read about the softening trade winds", href: "https://www.mycaribbeancharters.com/softening-trade-winds-bvi-luxury/" } },
        { title: "Summer · Warm water and quieter anchorages", copy: "Summer can suit groups looking for unhurried island time. Later summer can be quieter, and weather and yacht operating schedules matter more as hurricane season progresses.", link: { text: "Explore MCC’s late-summer guide", href: "https://www.mycaribbeancharters.com/island-hopping-bvis-secret-cays-season/" } },
        { title: "June–November · Hurricane season", copy: "The Atlantic hurricane season runs from June through November. Plan with flexibility and ask about yacht location, operating schedules and the weather provisions in your charter agreement." },
      ],
    },
    {
      title: "Choose Dates for Your Group",
      entries: [
        { title: "School holidays and family trips", copy: "Work around school dates, the ages of your guests and what they enjoy. A private yacht gives your crew room to plan around swimming, snorkeling, water toys and time ashore.", link: { text: "See the seven-day BVI itinerary for families", href: "https://www.mycaribbeancharters.com/the-best-caribbean-yacht-charter-itineraries-for-families/" } },
        { title: "Fixed weeks and flexible dates", copy: "Start early for a holiday, school break or other fixed week. With flexible dates, MCC can compare seasons, yacht availability, offers and captain-only or fully crewed options. The Sail & Stay package excludes Christmas and New Year’s weeks.", link: { text: "Browse current charter offers", href: "https://www.mycaribbeancharters.com/yacht-charter-special-offers/" } },
      ],
    },
  ],
  related: { text: "Explore BVI charter costs", href: "/bvi-yacht-charter-cost" },
};

export const metadata = guideMetadata(guide);

export default function BestTimeGuidePage() {
  return <CharterGuide guide={guide} />;
}
