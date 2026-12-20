import { asDestination, isDate, preferences, readTrip, requirements, validNumber, type Trip } from "./trip";

export type Question = "destination" | "guests" | "cabins" | "youngest" | "diving";
export type Interpretation = { trip: Trip; next?: Question; understood: boolean };
const aliases = {
  "british-virgin-islands": /\bbvi\b|british virgin islands|tortola|virgin gorda/i,
  "us-virgin-islands": /\busvi\b|u\.?s\.? virgin islands|st\.? thomas|st\.? john\b/i,
  "st-martin": /\b(?:saint|st\.?)\s*[- ]?martin\b|sint maarten/i,
  bahamas: /bahamas|exumas|nassau/i,
  antigua: /\bantigua\b/i,
  grenadines: /grenadines|grenada|st\.? vincent/i,
  any: /help me choose|anywhere|any destination|open to any/i,
};
const numberWords = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const count = "(\\d{1,3}|" + numberWords.join("|") + ")";
const number = (value: string | undefined) => value === undefined ? undefined : /^\d+$/.test(value) ? Number(value) : numberWords.indexOf(value.toLowerCase());
const extract = (text: string, unit: string) => number(new RegExp(`\\b${count}\\s+(?:${unit})\\b`, "i").exec(text)?.[1]);
const preferencePatterns = [/\bfamil(?:y|ies)\b|\b(?:kids|children|child)\b/i, /\bfriends\b/i, /mixed group/i, /relax|unwind/i, /active|adventur/i, /food|wine/i, /water\s?sports|kayak|paddleboard/i, /scuba|\bdiv(?:e|es|ing|ers)\b/i];
const requirementPatterns = [/\b(?:on[ -]?board|from (?:the |our )?(?:yacht|boat))\b/i, /water\s?sports|kayak|paddleboard/i, /(?:private|onboard) chef/i, /wheelchair/i, /separate beds|twin beds/i, /air conditioning/i, /child.friendly/i];

export function nextQuestion(trip: Trip, proposed?: Question): Question | undefined {
  if (!trip.destination) return "destination";
  if (!trip.guests) return "guests";
  if (proposed === "youngest" && (trip.children ?? 0) > 0 && trip.youngest === undefined) return proposed;
  if (proposed === "cabins" && !trip.cabins) return proposed;
  if (proposed === "diving" && trip.preferences.includes("Scuba diving") && !trip.requirements.includes("Onboard diving")) return proposed;
}

export function interpretLocally(text: string, prior: Trip, answering?: Question): Interpretation {
  const patch: Partial<Trip> = {};
  const areas = Object.entries(aliases).filter(([, pattern]) => pattern.test(text));
  if (areas.length) patch.destination = asDestination(areas.at(-1)?.[0]);
  const adults = extract(text, "adults?");
  const kids = extract(text, "kids?|children|child|infants?|teens?");
  const plain = /^\s*\d{1,3}\s*$/.test(text) ? Number(text) : undefined;
  const people = extract(text, "guests?|people|persons?");
  const party = extract(text, "of us(?!\\s+(?:(?:will|want to|plan to)\\s+)?(?:dive|scuba|are diving))");
  const correction = number(new RegExp(`\\b(?:make that|actually|change (?:it|the party) to)\\s+(?:only\\s+)?${count}\\s*[.!]?$`, "i").exec(text)?.[1]);
  const total = people ?? (adults !== undefined ? adults + (kids ?? 0) : undefined)
    ?? party ?? correction ?? (answering === "guests" ? (plain ?? numberWords.indexOf(text.trim().toLowerCase())) : undefined);
  if (validNumber(total)) {
    patch.guests = total;
    patch.children = validNumber(kids, 0, total) ? kids : adults !== undefined ? 0 : undefined;
    if (patch.children === 0) patch.youngest = undefined;
  } else if (validNumber(kids, 0, prior.guests ?? 100)) patch.children = kids;
  const budget = /(?:\b(?:budget(?: of| is)?|usd|us\$)\s*\$?|\$)\s*(\d[\d,]*(?:\.\d+)?)\s*(k\b)?/i.exec(text);
  if (budget && !/\b(?:eur|gbp|cad|aud)\b/i.test(text)) {
    const amount = Number(budget[1].replaceAll(",", "")) * (budget[2] ? 1000 : 1);
    if (validNumber(amount, 1, 100_000_000)) patch.budget = amount;
  }
  if (/\bcrewed\b/i.test(text)) patch.style = "crewed";
  else if (/\bcaptain[ -]only\b/i.test(text)) patch.style = "captain-only";
  else if (/\bbareboat\b/i.test(text)) patch.style = "bareboat";
  const cabins = extract(text, "cabins?|staterooms?") ?? (answering === "cabins" ? plain : undefined);
  if (validNumber(cabins)) patch.cabins = cabins;
  if (answering === "youngest" && validNumber(plain, 0, 17)) patch.youngest = plain;
  const nights = extract(text, "nights?") ?? (extract(text, "weeks?") ?? 0) * 7;
  if (validNumber(nights, 1, 90)) patch.nights = nights;
  const dateList = (text.match(/\b\d{4}-\d{2}-\d{2}\b/g) ?? []).filter(isDate);
  const timing = text.match(/\b(?:(?:next|this)\s+)?(?:easter|christmas|new year(?:'s)?|thanksgiving|spring break|january|february|march|april|may(?=\s+\d)|june|july|august|september|october|november|december)(?:\s+\d{4})?\b/i)?.[0];
  if (dateList.length >= 2) Object.assign(patch, { start: dateList[0], end: dateList[1], timing: undefined, flexible: false });
  else if (timing) Object.assign(patch, { timing, start: undefined, end: undefined, flexible: false });
  if (/\b(?:dates flexible|flexible dates)\b/i.test(text)) Object.assign(patch, { flexible: true, start: undefined, end: undefined, timing: undefined });
  const selectedPrefs = preferences.filter((_, index) => preferencePatterns[index].test(text));
  if (selectedPrefs.length) patch.preferences = [...new Set([...prior.preferences, ...selectedPrefs])];
  if (/\b(?:must|essential|required|need|non.negotiable)\b/i.test(text)) {
    const known = requirements.filter((_, index) => requirementPatterns[index]?.test(text) && (index !== 0 || /div(?:e|ing|ers)|scuba/i.test(text)));
    if (known.length) patch.requirements = [...new Set([...prior.requirements, ...known])];
    else if (!cabins && !total && !patch.style && !patch.budget) patch.requirements = [...new Set([...prior.requirements, "Other must-have" as const])];
  }
  const trip = readTrip({ ...prior, ...patch });
  return { trip, next: nextQuestion(trip), understood: Object.keys(patch).length > 0 };
}
