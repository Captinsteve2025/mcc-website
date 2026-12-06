export const proposalPath = "/request-my-yacht-proposal/";

export const cruisingAreas = {
  "british-virgin-islands": "British Virgin Islands",
  "us-virgin-islands": "US Virgin Islands",
  "st-martin": "St Martin",
  antigua: "Antigua",
  grenadines: "Grenadines",
  bahamas: "Bahamas",
  other: "Other cruising area",
  undecided: "Help me choose",
} as const;

export const charterTypes = {
  crewed: "Private crewed yacht",
  "captain-only": "Captain-only charter",
  bareboat: "Bareboat charter",
  cabin: "BVI Cabin Charter",
  "sail-and-stay": "Sail & Stay",
  undecided: "Help me choose",
} as const;

export type CruisingArea = keyof typeof cruisingAreas;
export type CharterType = keyof typeof charterTypes;

export const cabinRequestTypes = {
  enquiry: "BVI Cabin Charter",
  hold: "Cabin Hold Request",
  callback: "Cabin Callback Request",
} as const;

export function isCabinRequest(value: unknown): value is keyof typeof cabinRequestTypes {
  return typeof value === "string" && Object.hasOwn(cabinRequestTypes, value);
}

export function validGuestBreakdown(guests: number, adults: unknown, children: unknown): boolean {
  const valid = (count: unknown) => count === null || (typeof count === "number" && Number.isInteger(count) && count >= 0 && count <= guests);
  if (!valid(adults) || !valid(children)) return false;
  return typeof adults !== "number" || typeof children !== "number" || adults + children === guests;
}

export function isCruisingArea(value: unknown): value is CruisingArea {
  return typeof value === "string" && Object.hasOwn(cruisingAreas, value);
}

export function cruisingAreaForDestinationPath(path: string): CruisingArea | undefined {
  const pathname = path.replace(/\/$/, "");
  if (pathname === "/the-bahamas") return "bahamas";
  if (pathname === "/us-virgin-islands") return "us-virgin-islands";

  const [, section, slug] = pathname.split("/");
  if (section === "destinations" && isCruisingArea(slug)) return slug;
}

export function isCharterType(value: unknown): value is CharterType {
  return typeof value === "string" && Object.hasOwn(charterTypes, value);
}

const campaignKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;

export function campaignAttribution(input: unknown) {
  const result: Partial<Record<typeof campaignKeys[number], string>> = {};
  for (const key of campaignKeys) {
    const raw = input instanceof URLSearchParams ? input.get(key) : (input as Record<string, unknown> | null)?.[key];
    if (typeof raw !== "string") continue;
    const value = raw.trim();
    // Campaign names and codes only. Reject address-like or phone-like values.
    if (/^[a-z0-9][a-z0-9 ._-]{0,99}$/i.test(value) && /[a-z]/i.test(value)) result[key] = value;
  }
  return result;
}

export function enquiryPage(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 200 || !/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*[a-z0-9-]*\/?$/.test(value) || value.includes("//")) return null;
  const path = value.replace(/\/$/, "");
  return path ? path + "/" : "/";
}
