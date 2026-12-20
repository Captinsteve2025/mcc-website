import { NextResponse } from "next/server";
import { interpretLocally, nextQuestion, type Question } from "@/lib/concierge/conversation";
import { readConciergeJson } from "@/lib/concierge/http";
import { destinations, preferences, readTrip, requirements } from "@/lib/concierge/trip";

const questions = ["destination", "guests", "cabins", "youngest", "diving"];
const providerWindow = new Map<string, { expires: number; count: number }>();

function allowProviderCall(request: Request) {
  const now = Date.now();
  const address = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || "local";
  for (const [key, value] of providerWindow) if (value.expires <= now) providerWindow.delete(key);
  const current = providerWindow.get(address);
  if (current) {
    if (current.count >= 15) return false;
    current.count++;
  } else {
    if (providerWindow.size >= 1000) return false;
    providerWindow.set(address, { expires: now + 60_000, count: 1 });
  }
  return true;
}

export async function POST(request: Request) {
  const body = await readConciergeJson(request, 4096);
  const text = typeof body?.text === "string" ? body.text.trim().slice(0, 600) : "";
  if (!text) return NextResponse.json({ error: "Enter a trip detail." }, { status: 400 });
  const trip = readTrip(body?.trip);
  const question = questions.includes(String(body?.answering)) ? body!.answering as Question : undefined;
  const fallback = interpretLocally(text, trip, question);
  const apiKey = process.env.MCC_CONCIERGE_OPENAI_API_KEY;
  if (!apiKey || !allowProviderCall(request)) return NextResponse.json(fallback);

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(3500),
      body: JSON.stringify({
        model: process.env.MCC_CONCIERGE_OPENAI_MODEL ?? "gpt-4o-mini",
        store: false,
        response_format: { type: "json_object" },
        max_completion_tokens: 350,
        messages: [{
          role: "system",
          content: `Extract only explicitly supplied trip changes as {patch, next}. Never infer exact dates from a holiday. Preserve date language in timing. If a changed party size invalidates children or ages, clear those fields with null. If new approximate dates replace old exact dates clear start/end and flexible. Include children in total, and don't take diver counts as guest counts. Destination enum: ${Object.keys(destinations).join(", ")}. Allowed patch keys: budget (explicit total USD integer only), style (crewed, captain-only or bareboat), destination, guests, children, youngest, cabins, nights, start, end, timing, flexible, preferences, requirements. Preferences: ${preferences.join(", ")}. Explicit requirements: ${requirements.join(", ")}. Preserve existing preferences and requirements unless asked to change them. No contact details. Suggest next only when useful: destination, guests, cabins, youngest, or diving. Ask for a cabin count only if the visitor indicates a cabin requirement but gives no count, and ask about diving only when onboard versus rendezvous matters. Do not generate yacht information.`,
        }, { role: "user", content: JSON.stringify({ currentTrip: trip, question, text: text.replace(/[^\s@]+@[^\s@]+/g, "[email omitted]") }) }],
      }),
    });
    if (!response.ok) return NextResponse.json(fallback);
    const data = await response.json();
    const parsed = JSON.parse(data.choices?.[0]?.message?.content ?? "{}");
    const patch = parsed.patch && typeof parsed.patch === "object" && !Array.isArray(parsed.patch) ? parsed.patch : {};
    const interpreted = readTrip({ ...fallback.trip, ...patch });
    // Explicitly parsed basic facts take precedence over model guesses.
    if (fallback.trip.destination !== trip.destination) interpreted.destination = fallback.trip.destination;
    if (fallback.trip.guests !== trip.guests) {
      interpreted.guests = fallback.trip.guests;
      interpreted.children = fallback.trip.children;
    }
    return NextResponse.json({ trip: interpreted, next: nextQuestion(interpreted, parsed.next),
      understood: fallback.understood || JSON.stringify(interpreted) !== JSON.stringify(trip) });
  } catch {
    return NextResponse.json(fallback);
  }
}
