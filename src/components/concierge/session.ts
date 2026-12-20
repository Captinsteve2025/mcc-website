import { asDestination, emptyTrip, readTrip, type Trip } from "@/lib/concierge/trip";

const key = "mcc-charter-concierge-v1";
type Session = { trip: Trip; advisorDestination?: Trip["destination"]; email?: string; references?: Record<string, string> };

export function readSession(): Session {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (data) return { ...data, advisorDestination: asDestination(data.advisorDestination), trip: readTrip(data.trip) };
  } catch {
    // Some browsers block storage. The open panel still works in memory.
  }
  return { trip: emptyTrip };
}

export function updateSession(update: Partial<Session>) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ ...readSession(), ...update }));
  } catch {
    // Keep the current form usable without session storage.
  }
}

export function referenceFor(fingerprint: string) {
  const references = readSession().references ?? {};
  if (references[fingerprint]) return references[fingerprint];
  const reference = crypto.randomUUID();
  updateSession({ references: Object.fromEntries([...Object.entries(references).slice(-24), [fingerprint, reference]]) });
  return reference;
}
