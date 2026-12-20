import { NextResponse } from "next/server";
import { searchConcierge } from "@/lib/concierge/inventory";
import { readConciergeJson } from "@/lib/concierge/http";
import { withCyaReadSignal } from "@/lib/cya";
import { signShortlist } from "@/lib/concierge/shortlist";
import { readTrip, yachtIdPattern, type PriceSearch } from "@/lib/concierge/trip";

export const maxDuration = 60;

export async function POST(request: Request) {
  const body = await readConciergeJson(request);
  const trip = readTrip(body?.trip);
  if (!trip.destination || !trip.guests) return NextResponse.json({ error: "Select a destination and party size." }, { status: 400 });
  const price = body?.price as PriceSearch | undefined;
  if (price && (typeof price.id !== "string" || !yachtIdPattern.test(price.id) || typeof price.amount !== "number"
    || !Number.isFinite(price.amount) || price.amount <= 0 || typeof price.basis !== "string" || price.basis.length > 100
    || !["near", "less", "more"].includes(price.direction))) {
    return NextResponse.json({ error: "Select a yacht rate to compare." }, { status: 400 });
  }
  const signal = body?.advisor === true ? AbortSignal.any([request.signal, AbortSignal.timeout(9000)]) : undefined;
  try {
    const result = signal
      ? await withCyaReadSignal(signal, () => searchConcierge(trip, price, signal))
      : await searchConcierge(trip, price);
    return NextResponse.json({ ...result, shortlist: signShortlist(result.matches) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    const error = signal?.aborted
      ? "The catalogue is busy. Please try again in a minute or ask an MCC expert to check your plans."
      : "The yacht catalogue is temporarily unavailable. Please try again.";
    return NextResponse.json({ error }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
