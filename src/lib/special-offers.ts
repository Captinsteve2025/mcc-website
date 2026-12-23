export const specialOfferStatuses = ["draft", "approved", "withdrawn"] as const;
export type SpecialOfferStatus = (typeof specialOfferStatuses)[number];
export type SpecialOfferFields = {
  yacht_id: string;
  yacht_name: string;
  cruising_area: string;
  image_url: string | null;
  cya_special_id: string | null;
  headline: string;
  badge: string;
  terms: string;
  booking_deadline: string | null;
  travel_start: string | null;
  travel_end: string | null;
  on_homepage: boolean;
  on_crewed_page: boolean;
  on_yacht_page: boolean;
  status: SpecialOfferStatus;
};

export type SpecialOffer = SpecialOfferFields & { id: string; updated_at: string };

export type CyaSpecial = { id: string | null; title: string; details: string; start: string; end: string };

export type CyaOfferSource = {
  yacht: { name: string; area: string; image: string | null } | null;
  offers: CyaSpecial[];
  feedAvailable: boolean;
};

export type CyaListedSpecial = CyaSpecial & {
  yachtId: string;
  yachtName: string;
  areas: string[];
  image: string | null;
  timing: "active" | "upcoming";
};

const yachtIdPattern = /^[a-f0-9]{24}$/i;

export function getSpecialOfferYachtId(input: string) {
  const value = input.trim();
  if (yachtIdPattern.test(value)) return value.toLowerCase();
  try {
    const url = new URL(value, "https://www.mycaribbeancharters.com");
    if (url.protocol !== "https:" || !["www.mycaribbeancharters.com", "mycaribbeancharters.com"].includes(url.host)) return null;
    const id = /^\/charter-yachts\/([a-f0-9]{24})\/?$/i.exec(url.pathname)?.[1];
    return id?.toLowerCase() ?? null;
  } catch {
    return null;
  }
}

const bviDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Tortola", year: "numeric", month: "2-digit", day: "2-digit",
});

export function offerDay() {
  return bviDate.format(new Date());
}

export function offerState(offer: SpecialOfferFields, today: string) {
  if (offer.status === "withdrawn") return "Archived";
  if (offer.status === "draft") return "Draft";
  if ((offer.booking_deadline && offer.booking_deadline < today) ||
      (offer.travel_end && offer.travel_end < today)) return "Expired";
  return "Active";
}

export function offerTitleKey(title: string) {
  return title.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

// Input is the approved public feed, ordered by deadline. Only offers
// already published on Crewed Charters can fill an unassigned slot.
export function homepageOffers<T extends Pick<SpecialOfferFields, "yacht_id" | "on_homepage" | "on_crewed_page">>(offers: T[]): T[] {
  const cards: T[] = [];
  for (const pinned of [true, false]) {
    for (const offer of offers) {
      if (offer.on_homepage !== pinned || (!pinned && !offer.on_crewed_page)) continue;
      if (cards.some(card => card.yacht_id === offer.yacht_id)) continue;
      cards.push(offer);
      if (cards.length === 3) return cards;
    }
  }
  return cards;
}
