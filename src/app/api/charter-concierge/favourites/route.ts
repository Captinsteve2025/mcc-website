import { NextResponse } from "next/server";
import { isIP } from "node:net";
import { CyaApiError, getYachtDetail, type Yacht } from "@/lib/cya";
import { guestAgeRestriction, parseAccommodation, parseSeasons, str } from "@/lib/yacht-detail";
import { money } from "@/lib/yacht-pricing";
import { readConciergeJson } from "@/lib/concierge/http";
import { favouriteIds } from "@/lib/concierge/favourites";
import { labelForTerms, managedPriority, yachtFacts } from "@/lib/concierge/inventory";
import { readSharedFavourites, shareFavourites, signShortlist } from "@/lib/concierge/shortlist";
import { advisorFixtureMode, advisorFixtures } from "@/lib/concierge/preview";
import { isDate, readTrip, type Match, type Trip } from "@/lib/concierge/trip";

const headers = { "Cache-Control": "private, no-store" };
const windows = new Map<string, { expires: number; remaining: number }>();

// This per-instance budget supplements the shared CYA client limits.
function allowReads(request: Request, count: number) {
  const address = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ?? "";
  const key = isIP(address) ? address : "unknown";
  const now = Date.now();
  for (const [id, window] of windows) if (window.expires <= now) windows.delete(id);
  if (!windows.has(key) && windows.size >= 1000) return false;
  const window = windows.get(key) ?? { expires: now + 60_000, remaining: 48 };
  if (window.remaining < count) return false;
  window.remaining -= count;
  windows.set(key, window);
  return true;
}

// Favourites can span destinations and searches. Display the season and
// basis of a published example, never imply it applies to the current trip.
function describe(id: string, yacht: Yacht, trip: Trip): Match | null {
  const name = str(yacht.yachtName)?.replace(/\s+/g, " ").slice(0, 100);
  if (!name || str(yacht._id ?? yacht.id)?.toLowerCase() !== id || yacht.viewyacht_show === false) return null;
  const facts = yachtFacts(yacht);
  const today = new Date().toISOString().slice(0, 10);
  const seasons = parseSeasons(yacht).filter(s =>
    isDate(s.startDate) && isDate(s.endDate) && s.endDate >= today && s.startDate <= s.endDate &&
    s.currency && /^[A-Z]{3}$/.test(s.currency) && (!trip.start || (s.startDate <= trip.start && s.endDate >= (trip.end ?? trip.start)))
  ).sort((a, b) => a.startDate!.localeCompare(b.startDate!));
  const partyRate = seasons.find(s => s.guestRates.some(r => r.guests === trip.guests));
  const season = partyRate ?? seasons.find(s => s.basePrice);
  const guestRate = partyRate?.guestRates.find(r => r.guests === trip.guests);
  const price = guestRate && season ? season.currency + " " + money(guestRate.amount, season.currency) + " / week · " + trip.guests + " guests"
    : season?.basePrice ? "From " + season.currency + " " + money(season.basePrice, season.currency) + " / week" : null;
  const restriction = guestAgeRestriction(parseAccommodation(yacht));
  const reason = [
    facts.capacity && (trip.guests && trip.guests > facts.capacity ? "Below your guest count" : "Sleeps up to " + facts.capacity),
    facts.cabins && (trip.cabins && trip.cabins > facts.cabins ? "Fewer cabins than requested" : facts.cabins + " guest cabins"),
    restriction && `Above ${restriction.adults} guests, age limits and prior approval apply`,
    managedPriority(id) > 0 && "MCC managed",
  ].filter(Boolean).join(" · ");
  return {
    id, name, ...facts, managed: managedPriority(id) > 0,
    rate: price && season ? [price, labelForTerms(season), season.dates].join(" · ") : "Rate on request",
    rateTerms: season ? { apa: season.apa, notes: [season.terms, season.additionalRateDetails].filter((n): n is string => !!n) } : undefined,
    amount: null, basis: null, reason: reason || "Ask MCC to confirm the accommodation",
    availability: "Availability to be confirmed by MCC",
  };
}

export async function POST(request: Request) {
  const body = await readConciergeJson(request, 4096);
  const shared = body && "share" in body;
  const ids = shared ? readSharedFavourites(body.share) : favouriteIds(body?.ids);
  if (!ids) return NextResponse.json({ error: shared ? "This link is invalid or expired." : "Check your selection." }, { status: 400, headers });
  if (!allowReads(request, ids.length)) return NextResponse.json({ error: "Please wait a minute and try again." },
    { status: 429, headers: { ...headers, "Retry-After": "60" } });
  const trip = readTrip(shared ? null : body?.trip);
  const fixture = advisorFixtureMode() ? advisorFixtures() : null;
  const signal = AbortSignal.timeout(9000);
  const rows = await Promise.all(ids.map(async id => {
    try {
      const yacht = fixture ? fixture.yachts.find(entry => entry.id === id) : await getYachtDetail(id, signal);
      return { id, yacht: yacht ? describe(id, yacht, trip) : null };
    } catch (error) {
      return { id, yacht: null, unavailable: !(error instanceof CyaApiError && error.status === 404) };
    }
  }));
  const matches = rows.flatMap(row => row.yacht ? [row.yacht] : []);
  const complete = !shared && matches.length === ids.length;
  return NextResponse.json({
    rows, shortlist: complete ? signShortlist(matches, true) : null, share: complete ? shareFavourites(ids) : null,
  }, { headers });
}
