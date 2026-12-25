import "server-only";

import { DESTINATION_AREA_MAPPING, getOperatingAreas, getYachtDetail, resolveDestinationAreas, startYachtSearchSession, withCyaReadSignal, yachtSeasonAreaNames, type Yacht } from "@/lib/cya";
import { mccFleetRegister } from "@/lib/mcc-fleet-register";
import { getYachtAvailability } from "@/lib/yacht-content";
import { collectGallery, guestAgeRestriction, parseAccommodation, parseCrew, parseSeasons, parseWatersports, str, type SeasonRate } from "@/lib/yacht-detail";
import { classifyYachtType, customerClassLabel } from "@/lib/similar-yachts";
import { advisorFixtureMode, advisorFixtures } from "./preview";
import { money } from "@/lib/yacht-pricing";
import { isDate, yachtIdPattern, type Match, type PriceSearch, type Trip } from "./trip";

const pageSize = 100;
const detailLimit = 20;
const datedDetailLimit = 14;
const regionAliases: Record<string, string> = {
  "british virgin islands": "caribbean virgin islands (bvi)",
  "us virgin islands": "caribbean virgin islands (us)",
  "st martin": "caribbean leewards",
  antigua: "caribbean leewards",
  grenadines: "caribbean windwards",
  "the grenadines": "caribbean windwards",
};
const normalizeArea = (area: string) => regionAliases[area.trim().toLowerCase()] ?? area.trim().toLowerCase();
const management = new Map(mccFleetRegister.map(yacht => [yacht.cyaId, yacht.management]));

export function managedPriority(id: string) {
  if (management.get(id) === "full-management") return 2;
  return management.get(id) === "management-lite" ? 1 : 0;
}

export function labelForTerms(season: SeasonRate) {
  const value = season.charterType?.toLowerCase().trim();
  if (value && /^(?:all[ -]?)?inclusive$/.test(value)) return "All-inclusive";
  if (value === "plus expenses") return "Plus expenses";
  if (value === "bareboat") return "Bareboat";
  if (value === "captain only" || value === "captain-only") return "Captain only";
  return "Terms to confirm";
}

function positive(value: unknown): number | null {
  const n = typeof value === "string" || typeof value === "number" ? Number(value) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}

function recordId(yacht: Yacht) {
  const id = str(yacht._id ?? yacht.id);
  return id && yachtIdPattern.test(id) ? id : null;
}

function knownYes(value: unknown) {
  return value === true || typeof value === "string" && /^(?:yes|true|on board|onboard)$/i.test(value.trim());
}

function tripNights(trip: Trip) {
  return trip.start && trip.end ? (Date.parse(trip.end) - Date.parse(trip.start)) / 86_400_000 : trip.nights ?? 7;
}

function easterDate(year: number) {
  // Gregorian computus. The day is used to choose an indicative season only.
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const day = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  return new Date(Date.UTC(year, Math.floor(day / 31) - 1, day % 31 + 1)).toISOString().slice(0, 10);
}

function holidayDay(timing: string | undefined, today: string) {
  if (!timing) return undefined;
  const year = Number(today.slice(0, 4));
  const explicit = /\b20\d{2}\b/.exec(timing)?.[0];
  const day = (y: number) => /easter/i.test(timing) ? easterDate(y) : /christmas/i.test(timing) ? `${y}-12-25`
    : /new year/i.test(timing) ? `${y}-01-01` : undefined;
  const current = day(explicit ? Number(explicit) : year);
  return current && !explicit && current < today ? day(year + 1) : current;
}

function durationLabel(amount: number, currency: string, guests: number, terms: string) {
  return `${currency} ${money(amount, currency)} / week · ${guests} guests · ${terms}`;
}

function seasonRate(yacht: Yacht, season: SeasonRate, index: number, trip: Trip) {
  const raw = Array.isArray(yacht.seasons) ? yacht.seasons[index] : null;
  const amount = season.guestRates.find(row => row.guests === trip.guests)?.amount;
  const terms = labelForTerms(season);
  const currency = season.currency;
  if (!currency || !/^[A-Z]{3}$/.test(currency)) return null;
  const minimum = positive(raw?.minimum_nights ?? raw?.min_nights)
    ?? Number(/\bminimum\s+(\d+)\s+nights?/i.exec(season.additionalRateDetails ?? "")?.[1] ?? 0);
  if (minimum > tripNights(trip)) return null;
  const base = positive(raw?.base_price);
  if (amount && tripNights(trip) === 7) {
    return { amount, basis: `${currency}|7|${trip.guests}|${terms}`, rate: durationLabel(amount, currency, trip.guests!, terms) };
  }
  if (!amount && !base) return null;
  return {
    amount: null, basis: null,
    rate: amount
      ? `${durationLabel(amount, currency, trip.guests!, terms)} · Trip quote on request`
      : `From ${currency} ${money(base!, currency)} / week · ${terms} · Party rate on request`,
  };
}

type Candidate = Match & { priority: number; fit: number; turnaround: number; ageUnknown: boolean };
export function yachtFacts(yacht: Yacht) {
  const { pax, cabins } = parseAccommodation(yacht);
  const id = recordId(yacht) ?? undefined;
  const yachtType = classifyYachtType(yacht.yachtType, id) ? customerClassLabel(yacht.yachtType, id) : str(yacht.yachtType);
  return {
    capacity: pax && pax > 0 ? pax : null, cabins: cabins && cabins > 0 ? cabins : null, yachtType,
    areas: [...new Set([...yachtSeasonAreaNames(yacht), ...parseSeasons(yacht).flatMap(s => s.areas)])],
    image: collectGallery(yacht).find(image => image.src.startsWith("https://"))?.src ?? null,
  };
}

function buildCandidate(yacht: Yacht, trip: Trip, areaNames: Set<string>, today: string, advisor: boolean): Candidate | null {
  const id = recordId(yacht);
  const name = str(yacht.yachtName);
  if (!id || !name || yacht.viewyacht_show === false) return null;
  const accommodation = parseAccommodation(yacht);
  const { pax, cabins, configLine } = accommodation;
  if (!pax || pax < trip.guests! || (trip.cabins && (!cabins || cabins < trip.cabins))) return null;

  const age = guestAgeRestriction(accommodation);
  if (age && trip.guests! > age.adults && ((trip.children !== undefined && trip.guests! - trip.children > age.adults)
    || (trip.youngest !== undefined && trip.youngest >= age.age))) return null;
  const restrictedCapacity = Boolean(age && trip.guests! > age.adults);
  const ageUnknown = restrictedCapacity && (trip.children === undefined || trip.youngest === undefined);

  const amenities = parseWatersports(yacht).items.filter(item => !/^(?:no|none|not available)\b/i.test(item));
  const privateChef = parseCrew(yacht).some(member => /\bchef\b/i.test(member.role));
  // Accept explicit onboard fields only. Crew qualifications and rendezvous
  // references do not establish an onboard dive programme.
  const dive = yacht.scubaDiving && typeof yacht.scubaDiving === "object" ? yacht.scubaDiving as Record<string, unknown> : {};
  const diveProgram = str(dive.scuba_on_board) ?? "";
  const onboard = !/rendezvous|not onboard|none/i.test(diveProgram) && (
    knownYes(yacht.onboard_diving ?? yacht.scuba_onboard ?? dive.scuba_on_board)
    || /^(?:on[ -]?board|on[ -]?board scuba diving)(?:[ -]+(?:included|not included|at (?:extra|additional) cost))?$/i.test(diveProgram)
    || /^(?:diving |scuba )?(?:included|at (?:extra|additional) cost)$/i.test(diveProgram)
  );
  const rendezvous = /^rendezvous\b/i.test(diveProgram);
  const kids = yacht.ChildrenAllowed ?? yacht.children_allowed ?? yacht.kids_allowed;
  if ((trip.children ?? 0) > 0 && (kids === false || /^(?:no|false)$/i.test(str(kids) ?? ""))) return null;
  const verified = {
    "Onboard diving": onboard,
    "Watersports equipment": amenities.length > 0,
    "Private chef": privateChef,
    "Wheelchair access": knownYes(yacht.wheelchair_accessible),
    "Separate beds": Boolean(configLine && /\b(?:twin|single) cabin/i.test(configLine)),
    "Air conditioning": knownYes(yacht.air_conditioning) || /^(?:full|partial)$/i.test(str(yacht.air_conditioning) ?? ""),
    "Child-friendly yacht": knownYes(kids),
    "Other must-have": false,
  };
  if (trip.requirements.some(item => !verified[item])) return null;

  const holidays = /holiday|easter|christmas|new year|thanksgiving/i;
  const guideDay = holidayDay(trip.timing, today);
  const matchedSeasons = parseSeasons(yacht).map((season, index) => ({ season, index })).filter(({ season }) =>
    season.areas.some(area => areaNames.has(normalizeArea(area))) && isDate(season.startDate) && isDate(season.endDate)
    && season.endDate >= today && season.startDate <= season.endDate);
  if (!matchedSeasons.length && !yachtSeasonAreaNames(yacht).some(area => areaNames.has(normalizeArea(area)))) return null;

  const dateStart = trip.start ?? guideDay;
  const dateEnd = trip.end ?? guideDay;
  const inSeason = matchedSeasons.filter(({ season }) => dateStart
    ? season.startDate! <= dateStart && season.endDate! >= (dateEnd ?? dateStart)
    : !holidays.test(`${season.title} ${season.category ?? ""}`));
  // Compare like for like. An overlapping holiday period takes precedence over a normal season.
  const ordered = inSeason.sort((a, b) => {
    const holidayPriority = (s: SeasonRate) => Number(holidays.test(`${s.title} ${s.category ?? ""}`));
    return (dateStart ? holidayPriority(b.season) - holidayPriority(a.season) : 0)
      || Number(b.season.startDate! <= today) - Number(a.season.startDate! <= today)
      || a.season.startDate!.localeCompare(b.season.startDate!);
  });
  const selected = ordered.find(({ season }) => {
    if (!trip.style) return true;
    const terms = labelForTerms(season);
    if (trip.style === "bareboat") return terms === "Bareboat";
    if (trip.style === "captain-only") return terms === "Captain only";
    return terms === "All-inclusive" || terms === "Plus expenses" ||
      (terms === "Terms to confirm" && (privateChef || /^crewed$/i.test(season.charterType ?? "")));
  });
  if (trip.style && !selected) return null;
  if (trip.start && trip.end && matchedSeasons.length && !selected) return null;
  const holidayQuote = guideDay && /christmas|new year/i.test(trip.timing ?? "")
    && !holidays.test(`${selected?.season.title ?? ""} ${selected?.season.category ?? ""}`);
  const rate = selected && !holidayQuote ? seasonRate(yacht, selected.season, selected.index, trip) : null;
  // Prefer the party rate. A published weekly starting price can also rule
  // a yacht out, but it cannot establish a party quote or be prorated.
  if (advisor && trip.budget && rate && selected?.season.currency !== "USD") return null;
  if (trip.budget && rate && selected?.season.currency === "USD" && tripNights(trip) === 7) {
    const weekly = rate.amount ?? (advisor ? selected.season.basePrice : null);
    if (weekly != null && weekly > trip.budget) return null;
  }
  const childFit = trip.preferences.includes("Family") && verified["Child-friendly yacht"];
  const diveFit = trip.preferences.includes("Scuba diving") && onboard;
  const sportFit = trip.preferences.some(p => p === "Watersports" || p === "Active & adventurous") && amenities.length > 0;
  const foodFit = trip.preferences.includes("Food & wine") && privateChef;
  const groupFit = trip.preferences.some(p => p === "Friends" || p === "Mixed group") && (cabins ?? 0) >= Math.ceil(trip.guests! / 2);
  const relaxFit = trip.preferences.includes("Relax & unwind") && privateChef;
  const features = [
    `Accommodates ${trip.guests} guests${cabins ? ` in ${cabins} guest cabins` : ""}`,
    diveFit && "onboard diving listed",
    trip.preferences.includes("Scuba diving") && !diveFit && rendezvous && "rendezvous diving listed",
    childFit && "families welcome",
    sportFit && "watersports equipment listed", (foodFit || relaxFit) && "chef listed",
    restrictedCapacity && "age restrictions may apply",
  ].filter(Boolean);

  const priority = managedPriority(id);
  const requirement = trip.requirements[0];
  const preferenceReason = diveFit ? "Onboard diving is listed"
    : sportFit ? "Watersports equipment is listed"
    : foodFit || relaxFit ? "A chef is listed in the crew profile"
    : childFit ? "The yacht welcomes families"
    : null;
  const fit = requirement ? `Matches your ${requirement.toLowerCase()} requirement`
    : preferenceReason ?? `Fits ${trip.guests} guests${cabins ? ` in ${cabins} ${cabins === 1 ? "cabin" : "cabins"}` : ""}`;
  const highlights = [privateChef && "Chef", onboard && "Onboard diving", amenities.length && "Watersports",
    verified["Air conditioning"] && "Air conditioning", verified["Child-friendly yacht"] && "Families welcome"]
    .filter((value): value is string => typeof value === "string");
  const layout = cabins && cabins > Math.ceil(trip.guests! / 2)
    ? `Your group of ${trip.guests} can spread out across ${cabins} guest cabins, giving you more flexibility with sleeping arrangements.`
    : cabins ? `With ${cabins} guest ${cabins === 1 ? "cabin" : "cabins"}, ${name} accommodates your group of ${trip.guests}.`
    : `${name} accommodates your group of ${trip.guests}.`;
  const fitReason = [layout, (requirement || preferenceReason) && fit + ".",
    priority > 0 ? "Our BVI team manages this yacht directly." :
      !preferenceReason && !requirement && highlights.length ? "Listed features include " + highlights.slice(0, 2).join(" and ").toLowerCase() + "." : "",
    restrictedCapacity && "Age restrictions may apply."].filter(Boolean).join(" ");
  const rateTerms = rate?.basis && selected ? {
    apa: selected.season.apa,
    notes: [...new Set([selected.season.terms, selected.season.additionalRateDetails].filter(
      (note): note is string => Boolean(note)
    ))],
  } : undefined;
  return {
    id, name, ...yachtFacts(yacht),
    rate: rate?.rate ?? (holidayQuote ? "Holiday rate on request" : "Rate on request"), amount: rate?.amount ?? null, basis: rate?.basis ?? null,
    highlights, rateTerms, reason: features.join(" · "), fitReason, managed: priority > 0, priority,
    fit: [childFit, diveFit, sportFit, foodFit, groupFit, relaxFit].filter(Boolean).length, ageUnknown,
    turnaround: selected?.season.turnaroundHours ?? 0,
    availability: "Availability to be confirmed by MCC",
  };
}

const legacyQuality = (a: Candidate, b: Candidate) => b.priority - a.priority || b.fit - a.fit || a.id.localeCompare(b.id);

// Compare rates only within a common currency, duration, party and terms.
function advisorScore(item: Candidate, trip: Trip, peers: Candidate[]) {
  const preferences = new Set(trip.preferences.map(p =>
    p === "Active & adventurous" ? "Watersports" : p === "Mixed group" ? "Friends" : p));
  const suitability = preferences.size ? 40 * item.fit / preferences.size : 40;
  const cabins = 12 * Math.min(1, (item.cabins ?? 0) / Math.max(trip.cabins ?? 0, Math.ceil(trip.guests! / 2)));
  const amenities = Math.min(8, (item.highlights?.length ?? 0) * 2);
  const rates = peers.filter(p => p.basis === item.basis && p.amount != null).map(p => p.amount!);
  const reference = Math.min(...rates);
  const value = item.amount && item.basis
    ? 30 * reference / item.amount : 0;
  return suitability + cabins + amenities + value + 5 * item.priority;
}

export function selectCandidates(candidates: Candidate[], price?: PriceSearch, trip?: Trip) {
  const scores = new Map(candidates.map(item => [item, trip ? advisorScore(item, trip, candidates) : 0]));
  const quality = trip ? (a: Candidate, b: Candidate) =>
    scores.get(b)! - scores.get(a)! || a.id.localeCompare(b.id) : legacyQuality;
  if (price) return candidates.filter(c => c.id !== price.id && c.basis === price.basis && c.amount !== null &&
    Math.abs(c.amount - price.amount) <= price.amount * 0.25 &&
    (price.direction === "near" || (price.direction === "less" ? c.amount < price.amount : c.amount > price.amount)))
    .sort((a, b) => Math.abs(a.amount! - price.amount) - Math.abs(b.amount! - price.amount) || quality(a, b)).slice(0, 3);

  const groups = new Map<string, Candidate[]>();
  for (const candidate of candidates) {
    if (!candidate.basis) continue;
    const group = groups.get(candidate.basis) ?? [];
    group.push(candidate);
    groups.set(candidate.basis, group);
  }
  const comparable = [...groups.entries()].sort(([a, left], [b, right]) =>
    right.length - left.length || Number(b.startsWith("USD|")) - Number(a.startsWith("USD|")) || a.localeCompare(b))[0]?.[1] ?? [];
  const sorted = comparable.sort((a, b) => a.amount! - b.amount! || quality(a, b));
  if (sorted.length <= 3) {
    const onRequest = candidates.filter(c => !c.basis).sort(quality);
    return [...sorted, ...onRequest].slice(0, 3);
  }

  // Rank by thirds so a single outlier cannot define the luxury band.
  const bands: Candidate[][] = [[], [], []];
  // Equal prices should never force a weaker match into a separate tier.
  let first = 0;
  sorted.forEach((candidate, index) => {
    if (!trip || candidate.amount !== sorted[first].amount) first = index;
    bands[Math.floor(first * 3 / sorted.length)].push(candidate);
  });
  const chosen = bands.flatMap(band => band.sort(quality).slice(0, 1));
  const remaining = sorted.filter(item => !chosen.includes(item)).sort(quality);
  while (chosen.length < 3) chosen.push(remaining.shift()!);
  // Keep a comparable independent option in the trio unless the managed
  // winner leads by more than the maximum management bonus.
  if (trip && chosen.length === 3 && chosen.every(item => item.managed)) {
    let gap = 10;
    let replacement: { index: number; item: Candidate } | undefined;
    for (const [index, winner] of chosen.entries()) {
      const band = bands.find(group => group.includes(winner))!;
      const item = band.find(candidate => !candidate.managed && !chosen.includes(candidate));
      if (!item) continue;
      const difference = scores.get(chosen[index])! - scores.get(item)!;
      if (difference <= gap) {
        gap = difference;
        replacement = { index, item };
      }
    }
    if (replacement) chosen[replacement.index] = replacement.item;
  }
  return chosen.sort((a, b) => a.amount! - b.amount!);
}

export async function searchConcierge(trip: Trip, price?: PriceSearch, advisorSignal?: AbortSignal) {
  const fixture = advisorSignal && advisorFixtureMode() ? advisorFixtures() : null;
  const areas = fixture?.areas ?? await getOperatingAreas();
  const supported = Object.keys(DESTINATION_AREA_MAPPING);
  const mapping = trip.destination === "any" ? supported : [trip.destination!];
  const resolved = mapping.flatMap(dest => resolveDestinationAreas(areas, dest));
  const areaNames = new Set(resolved.map(area => normalizeArea(area.name)));
  const today = new Date().toISOString().slice(0, 10);
  if (fixture) {
    const candidates = fixture.yachts.flatMap(yacht => {
      const candidate = buildCandidate(yacht, trip, areaNames, today, true);
      return candidate ? [candidate] : [];
    });
    return presentMatches(candidates, trip, price, true, true);
  }
  if (!areaNames.size) throw new Error("Missing CYA areas");
  const session = await startYachtSearchSession({
    areaIds: [...new Set(resolved.map(area => area.id))],
    areaNames: [...new Set(resolved.map(area => area.name))],
    minGuests: trip.guests!,
    typeWords: [],
  });
  const total = session.localTotal ?? session.localMatchCount ?? session.serverTotal ?? pageSize;
  const listings = (await Promise.all(Array.from({ length: Math.max(1, Math.ceil(total / pageSize)) },
    (_, index) => session.getPage(index + 1, pageSize)))).flat();
  advisorSignal?.throwIfAborted();
  const unique = new Map<string, Yacht>();
  for (const yacht of listings) {
    const id = recordId(yacht);
    if (id && yacht.viewyacht_show !== false && Number(yacht.pax) >= trip.guests!
      && (!trip.cabins || Number(yacht.cabins) >= trip.cabins)
      && yachtSeasonAreaNames(yacht).some(area => areaNames.has(normalizeArea(area)))) unique.set(id, yacht);
  }
  // Spread detail reads across the catalogue's indicative prices. This cap
  // protects CYA's shared quota and is surfaced when coverage is partial.
  const managed = [...unique.keys()].filter(id => managedPriority(id) > 0);
  const others = [...unique.keys()].filter(id => !managed.includes(id)).sort((a, b) =>
    (positive(unique.get(a)?.min_price_usd ?? unique.get(a)?.min_price) ?? Infinity)
    - (positive(unique.get(b)?.min_price_usd ?? unique.get(b)?.min_price) ?? Infinity) || a.localeCompare(b));
  // Reuse the same sample when an Advisor visitor adds dates. Otherwise
  // adjusting a single preference can cause a second sweep of the fleet.
  const cap = advisorSignal || (trip.start && trip.end) ? datedDetailLimit : detailLimit;
  // Reserve nine of fourteen reads for independent boats when available.
  // Spread both groups across indicative prices and reuse any spare slots.
  const managedSlots = advisorSignal ? Math.max(5, cap - others.length) : managed.length;
  const slots = Math.max(1, cap - Math.min(managedSlots, managed.length));
  const slotsForPrice = Math.floor(slots / 2);
  const estimate = (id: string) => positive(unique.get(id)?.min_price_usd ?? unique.get(id)?.min_price) ?? Infinity;
  const nearby = price?.basis.startsWith("USD|") ? others.slice().sort((a, b) =>
    Math.abs(estimate(a) - price.amount) - Math.abs(estimate(b) - price.amount)).slice(0, slotsForPrice) : [];
  const spread = others.filter(id => !nearby.includes(id));
  const remainingSlots = slots - nearby.length;
  const orderedManaged = managed.slice().sort((a, b) => estimate(a) - estimate(b) || a.localeCompare(b));
  const sampled = managed.length <= managedSlots ? managed : Array.from({ length: managedSlots },
    (_, i) => orderedManaged[Math.round(i * (managed.length - 1) / (managedSlots - 1))]);
  const ids = [...sampled, ...nearby, ...(spread.length <= remainingSlots ? spread : Array.from({ length: remainingSlots },
    (_, index) => spread[Math.round(index * (spread.length - 1) / Math.max(1, remainingSlots - 1))]))];
  const selectedIds = advisorSignal ? ids.slice(0, cap) : ids;
  const settled = await Promise.allSettled(selectedIds.map(id => getYachtDetail(id)));
  let failed = false;
  const candidates = settled.flatMap(result => {
    if (result.status === "rejected") {
      failed = true;
      return [];
    }
    const candidate = buildCandidate(result.value, trip, areaNames, today, !!advisorSignal);
    return candidate ? [candidate] : [];
  });

  if (advisorSignal && (failed || advisorSignal.aborted) && !candidates.length) throw new Error("Could not verify candidate details");
  let eligible = candidates;
  if (trip.start && trip.end) {
    const start = Date.parse(trip.start);
    const end = Date.parse(trip.end);
    // Keep the first three calendar checks first. A slow later batch
    // must never suppress already checked matches or expose unchecked dates.
    const checked = new Set<string>();
    for (const pending of batches(eligible, price, advisorSignal ? trip : undefined)) {
      if (advisorSignal?.aborted) { failed = true; break; }
      const conflicts = new Set<string>();
      await Promise.all(pending.map(async candidate => {
        const load = () => getYachtAvailability(candidate.id);
        const calendar = await (advisorSignal ? withCyaReadSignal(advisorSignal, load) : load()).catch(() => null);
        const buffer = candidate.turnaround * 3_600_000;
        if (calendar?.ranges.some(range => range.status !== "available" &&
          Date.parse(range.startDate) - buffer < end && Date.parse(range.endDate) + buffer >= start)) {
          conflicts.add(candidate.id);
        }
        if (advisorSignal && (!calendar || calendar.liveError)) {
          failed = true;
          candidate.availability = "Calendar unavailable · MCC must check your dates";
        }
        checked.add(candidate.id);
      }));

      eligible = eligible.filter(candidate => !conflicts.has(candidate.id));
    }
    eligible = eligible.filter(c => checked.has(c.id));
  }

  return presentMatches(eligible, trip, price, failed || unique.size > cap || !!session.localResultsIncomplete, !!advisorSignal);
}

function batches(input: Candidate[], price?: PriceSearch, trip?: Trip) {
  let pool = Array.from(new Map(input.map(item => [item.id.toLowerCase(), item])).values());
  const groups: Candidate[][] = [];
  while (pool.length) {
    const group = selectCandidates(pool, price, trip);
    if (!group.length) break;
    groups.push(group);
    pool = pool.filter(item => !group.includes(item));
  }
  return groups;
}

function presentMatches(eligible: Candidate[], trip: Trip, price: PriceSearch | undefined, partial: boolean, advisor: boolean) {
  const ordered: Match[] = batches(eligible, price, advisor ? trip : undefined).flat().map(
    ({ id, name, image, capacity, cabins, yachtType, areas, rate, amount, basis, rateTerms, reason, fitReason, managed, availability, highlights }) =>
      ({ id, name, image, capacity, cabins, yachtType, areas, rate, amount, basis, rateTerms, reason, fitReason, managed, availability, highlights }));
  const region = trip.destination && trip.destination !== "any" ? DESTINATION_AREA_MAPPING[trip.destination] : undefined;
  return {
    matches: ordered.slice(0, 3),
    additional: ordered.slice(3),
    partial,
    regionNote: region?.regionNote,
    clarifyAge: ordered.some(match => eligible.find(candidate => candidate.id === match.id)?.ageUnknown),
  };
}
