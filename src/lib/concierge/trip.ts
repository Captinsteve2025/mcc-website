export const destinations = {
  "british-virgin-islands": "British Virgin Islands",
  "us-virgin-islands": "US Virgin Islands",
  "st-martin": "St Martin",
  bahamas: "Bahamas",
  antigua: "Antigua",
  grenadines: "The Grenadines",
  any: "Any supported destination",
} as const;

export const preferences = [
  "Family", "Friends", "Mixed group", "Relax & unwind", "Active & adventurous",
  "Food & wine", "Watersports", "Scuba diving",
] as const;
export const requirements = ["Onboard diving", "Watersports equipment", "Private chef", "Wheelchair access", "Separate beds", "Air conditioning", "Child-friendly yacht", "Other must-have"] as const;

export type Destination = keyof typeof destinations;
export type Preference = typeof preferences[number];
export type Requirement = typeof requirements[number];
export const styles = ["crewed", "captain-only", "bareboat"] as const;
export type Trip = {
  budget?: number;
  style?: typeof styles[number];
  destination?: Destination;
  guests?: number;
  children?: number;
  youngest?: number;
  cabins?: number;
  nights?: number;
  start?: string;
  end?: string;
  timing?: string;
  flexible?: boolean;
  preferences: Preference[];
  requirements: Requirement[];
};

export type Match = {
  id: string;
  name: string;
  image: string | null;
  capacity: number | null;
  cabins: number | null;
  yachtType: string | null;
  areas: string[];
  rate: string;
  amount: number | null;
  basis: string | null;
  rateTerms?: { apa: number | null; notes: string[] };
  reason: string;
  fitReason?: string;
  highlights?: string[];
  managed: boolean;
  availability: string;
};

export type PriceSearch = { id: string; amount: number; basis: string; direction: "near" | "less" | "more" };
export const emptyTrip: Trip = { preferences: [], requirements: [] };
export const yachtIdPattern = /^[a-f0-9]{24}$/i;
export const emailPattern = /^[^\s@<>;,:]+@[^\s@<>;,:]+\.[^\s@<>;,:]+$/;
export const validNumber = (n: unknown, min = 1, max = 100): n is number =>
  typeof n === "number" && Number.isInteger(n) && n >= min && n <= max;
export function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function asDestination(value: unknown): Destination | undefined {
  return typeof value === "string" && Object.hasOwn(destinations, value) ? value as Destination : undefined;
}
export function readTrip(value: unknown): Trip {
  const t = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const guests = validNumber(t.guests) ? t.guests : undefined;
  const start = isDate(t.start) ? t.start : undefined;
  return {
    destination: asDestination(t.destination),
    budget: validNumber(t.budget, 1, 100_000_000) ? t.budget : undefined,
    style: styles.find(value => value === t.style),
    guests,
    children: validNumber(t.children, 0, guests ?? 100) ? t.children : undefined,
    youngest: validNumber(t.youngest, 0, 17) ? t.youngest : undefined,
    cabins: validNumber(t.cabins) ? t.cabins : undefined,
    nights: validNumber(t.nights, 1, 90) ? t.nights : undefined,
    start,
    end: isDate(t.end) && (!start || t.end > start) ? t.end : undefined,
    timing: typeof t.timing === "string" ? t.timing.trim().slice(0, 160) || undefined : undefined,
    flexible: t.flexible === true,
    preferences: preferences.filter(p => Array.isArray(t.preferences) && t.preferences.includes(p)),
    requirements: requirements.filter(r => Array.isArray(t.requirements) && t.requirements.includes(r)),
  };
}
export function yachtHref(id: string, trip?: Trip) {
  const params = new URLSearchParams();
  if (trip) {
    params.set("concierge", "1");
    if (trip.guests) params.set("guests", String(trip.guests));
    if (trip.destination && trip.destination !== "any") params.set("destination", trip.destination);
    if (trip.start) params.set("start", trip.start);
    if (trip.end) params.set("end", trip.end);
  }
  return `/charter-yachts/${id}${params.size ? `?${params}` : ""}`;
}
export function displayDates(start: string, end: string) {
  const formatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
  return `${formatter.format(new Date(start))} to ${formatter.format(new Date(end))}`;
}
