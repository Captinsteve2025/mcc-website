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
