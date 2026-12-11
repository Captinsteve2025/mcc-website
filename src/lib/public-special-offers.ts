import "server-only";

import { cleanText } from "@/lib/yacht-detail";

export type PublicSpecialOffer = {
  id: string;
  yacht_id: string;
  yacht_name: string;
  cruising_area: string;
  image_url: string | null;
  headline: string;
  badge: string;
  terms: string;
  booking_deadline: string;
  travel_start: string | null;
  travel_end: string | null;
  on_homepage: boolean;
  on_crewed_page: boolean;
  on_yacht_page: boolean;
};

type OfferFeed = { status: "ready"; offers: PublicSpecialOffer[] } | { status: "legacy" | "unavailable" };

const islandDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Tortola", year: "numeric", month: "2-digit", day: "2-digit",
});
const dateLabel = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", day: "numeric", month: "short", year: "numeric",
});
const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const yachtIdPattern = /^[a-f0-9]{24}$/;

let cached: { day: string; until: number; result: Promise<OfferFeed> } | undefined;

async function loadPublicOffers(base: string, key: string, today: string): Promise<OfferFeed> {
  const url = new URL("/rest/v1/mcc_public_special_offers", base);
  url.searchParams.set("order", "booking_deadline.asc,yacht_name.asc,id.asc");
  const response = await fetch(url, {
    headers: { apikey: key },
    cache: "no-store",
    signal: AbortSignal.timeout(1800),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    // Before the publication migration, keep serving the original CYA cards.
    return { status: response.status === 404 && error?.code === "PGRST205" ? "legacy" : "unavailable" };
  }
  const rows: PublicSpecialOffer[] = await response.json();
  if (!Array.isArray(rows)) return { status: "unavailable" };
  const offers = rows.flatMap(offer => {
    if (!offer || !uuidPattern.test(offer.id) || !yachtIdPattern.test(offer.yacht_id)
      || !offer.booking_deadline || offer.booking_deadline < today
      || (offer.travel_end && offer.travel_end < today)) return [];
    const yachtName = cleanText(offer.yacht_name);
    const headline = cleanText(offer.headline);
    const badge = cleanText(offer.badge);
    // Some source descriptions start with a paragraph marker missing its opening angle bracket.
    const terms = cleanText(offer.terms?.replace(/^p>(?=\s*<)/i, ""));
    if (!yachtName || !headline || !badge || !terms) return [];
    return [{
      ...offer, yacht_name: yachtName, headline, badge, terms,
      cruising_area: cleanText(offer.cruising_area) ?? "",
    }];
  });
  return { status: "ready", offers };
}

export function getPublicSpecialOffers(): Promise<OfferFeed> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return Promise.resolve({ status: "legacy" });
  const now = Date.now();
  const day = islandDate.format(now);
  if (cached?.day === day && cached.until > now) return cached.result;
  const result = loadPublicOffers(url, key, day).catch((): OfferFeed => ({ status: "unavailable" }));
  cached = { day, until: now + 30_000, result };
  return result;
}

export async function getYachtPublicSpecialOffers(yachtId: string) {
  const feed = await getPublicSpecialOffers();
  return feed.status === "ready" ? feed.offers.filter(offer => offer.on_yacht_page && offer.yacht_id === yachtId) : [];
}

export function specialOfferAnchor(offer: PublicSpecialOffer) {
  return `special-offer-${offer.id}`;
}

export function formatSpecialOfferDate(date: string) {
  return dateLabel.format(new Date(`${date}T00:00:00Z`));
}
