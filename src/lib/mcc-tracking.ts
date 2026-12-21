import { isCharterType, isCruisingArea } from "@/lib/charter-enquiry-fields";
import { asDestination, validNumber, yachtIdPattern, type Trip } from "@/lib/concierge/trip";

type ConciergeAction = "opened" | "destination_selected" | "guest_count_selected" | "group_preferences_selected"
  | "matches_viewed" | "yacht_selected" | "shortlist_submitted" | "availability_submitted" | "hold_submitted";
type AdvisorAction = "landing_viewed" | "detail_opened" | "favourite_added" | "favourite_removed" |
  "favourites_viewed" | "comparison_viewed" | "shortlist_shared" | "email_started" | "enquiry_started" | "human_requested" | "chat_clicked" | "chat_opened" | "chat_started";
type MccEvent = `mcc_advisor_${AdvisorAction}` | "mcc_enquiry_submitted" | `mcc_concierge_${ConciergeAction}`;
export type TrackingEntry = typeof entryPoints[number];

export type TrackingFields = {
  entryPoint: TrackingEntry;
  destination?: unknown;
  guests?: unknown;
  groupType?: unknown;
  yachtId?: unknown;
  managed?: boolean;
  charterType?: unknown;
  budget?: unknown;
};

const sent = new Set<string>();
const entryPoints = ["advisor", "catalogue", "homepage", "destination", "crewed_charters", "proposal", "yacht_detail"] as const;
const groupTypes = ["family", "friends", "mixed", "adults_only"];

export function tripGroupType(trip: Trip) {
  if (trip.children && trip.children > 0) return "family";
  if (trip.preferences.includes("Mixed group")) return "mixed";
  if (trip.preferences.includes("Family")) return "family";
  if (trip.preferences.includes("Friends")) return "friends";
  if (trip.children === 0) return "adults_only";
}

function budgetRange(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return null;
  if (value < 10000) return "under_10000";
  if (value < 25000) return "10000_to_24999";
  if (value < 50000) return "25000_to_49999";
  if (value < 100000) return "50000_to_99999";
  return "100000_plus";
}

export function pushMccEvent(event: MccEvent, fields: TrackingFields, dedupeKey: string) {
  if (typeof window === "undefined") return;
  const key = `mcc-gtm:${event}:${dedupeKey}`;
  if (sent.has(key)) return;
  try {
    if (window.sessionStorage.getItem(key)) return;
  } catch {
    // The in-memory guard also works when browser storage is unavailable.
  }

  const browser = window as Window & { dataLayer?: unknown[] };
  // Clear missing values so GTM cannot inherit parameters from a previous event.
  const payload = {
    event,
    entry_point: entryPoints.includes(fields.entryPoint) ? fields.entryPoint : null,
    destination: isCruisingArea(fields.destination) ? fields.destination : asDestination(fields.destination) ?? null,
    guest_count: validNumber(fields.guests) ? fields.guests : null,
    group_type: typeof fields.groupType === "string" && groupTypes.includes(fields.groupType) ? fields.groupType : null,
    yacht_id: typeof fields.yachtId === "string" && yachtIdPattern.test(fields.yachtId) ? fields.yachtId : null,
    mcc_managed: typeof fields.managed === "boolean" ? String(fields.managed) : null,
    charter_type: isCharterType(fields.charterType) ? fields.charterType : null,
    budget_range: budgetRange(fields.budget),
  };

  sent.add(key);
  try {
    (browser.dataLayer ??= []).push(payload);
  } catch {
    sent.delete(key);
    return;
  }
  try {
    window.sessionStorage.setItem(key, "1");
  } catch {
    // The event is already queued and guarded in memory.
  }
}
