import { getYachtDetail, yachtSeasonAreaNames, type Yacht } from "@/lib/cya";
import { managedPriority } from "@/lib/concierge/inventory";
import { fetchFullCatalogue } from "@/lib/similar-yachts";
import { collectGallery, parseAccommodation, parseCrew, parseSeasons, str } from "@/lib/yacht-detail";

export const charterFitTitles = {
  families: "BVI Yachts for Families",
  "first-time": "BVI Yachts for First-Time Charterers",
  divers: "BVI Yachts for Scuba Divers",
  celebrations: "BVI Yachts for Groups Celebrating Together",
} as const;

export type CharterFit = keyof typeof charterFitTitles;
const allInclusiveTerms = /^(?:all\s*)?inclusive$/i;

function includesBvi(areas: string[]) {
  return areas.some((area) => /^(?:British Virgin Islands|BVI|Caribbean Virgin Islands \((?:BVI|US\/BVI)\))$/i.test(area.trim()));
}

function hasCaptainAndChef(yacht: Yacht) {
  const crew = parseCrew(yacht);
  return crew.length >= 2 && crew.some(({ role }) => /\bcaptain\b/i.test(role)) && crew.some(({ role }) => /\bchef\b/i.test(role));
}

function childPolicy(yacht: Yacht) {
  return yacht.ChildrenAllowed ?? yacht.children_allowed ?? yacht.kids_allowed;
}

function matchYacht(yacht: Yacht, fit: CharterFit, allInclusive: boolean): string | null {
  if (fit === "families") {
    const allowed = childPolicy(yacht);
    return allInclusive && (allowed === true || /^(?:yes|true)$/i.test(str(allowed) ?? "")) ? "Children welcome. Ask about age limits." : null;
  }
  if (fit === "first-time") return allInclusive ? "All-inclusive option with a captain and chef." : null;
  if (fit === "celebrations") {
    const { pax, cabins } = parseAccommodation(yacht);
    return (pax ?? 0) >= 8 && (cabins ?? 0) >= 4 ? "At least eight guests and four cabins." : null;
  }

  const diving = yacht.scubaDiving as { scuba_on_board?: unknown } | undefined;
  const program = str(diving?.scuba_on_board) ?? "";
  if (/^rendezvous(?: diving)?(?:\s+(?:included|not included|at (?:extra|additional) cost))?$/i.test(program)) {
    return "Rendezvous scuba diving listed. Ask about fees and arrangements.";
  }
  if (!/rendezvous|not\s+on[ -]?board|no(?:ne)?\b/i.test(program)
      && (/^(?:yes|true|on[ -]?board(?: scuba diving)?|(?:diving |scuba )?included|at (?:extra|additional) cost)(?:\s+(?:included|not included|at (?:extra|additional) cost))?$/i.test(program)
        || /^(?:yes|true)$/i.test(String(yacht.onboard_diving ?? yacht.scuba_onboard ?? "")))) {
    return "Onboard scuba diving listed. Ask about requirements and fees.";
  }
  return null;
}

export async function getCharterFitYachts(fit: CharterFit) {
  const catalogue = await fetchFullCatalogue();
  const candidates = catalogue.flatMap((yacht) => {
    const id = str(yacht._id ?? yacht.id);
    if (!id || !/^[a-f\d]{24}$/i.test(id) || yacht.viewyacht_show === false || !includesBvi(yachtSeasonAreaNames(yacht))) return [];
    if (fit === "celebrations" && !matchYacht(yacht, fit, false) && yacht.pax != null && yacht.cabins != null) return [];
    const advertisedFit = Boolean(matchYacht(yacht, fit, allInclusiveTerms.test(str(yacht.charter_type) ?? "")));
    return [{ id, priority: managedPriority(id), advertisedFit, advertisedCrew: hasCaptainAndChef(yacht) }];
  }).sort((a, b) => Number(b.advertisedFit) - Number(a.advertisedFit) || b.priority - a.priority
    || Number(b.advertisedCrew) - Number(a.advertisedCrew));

  // Summary records can omit the exact crew and amenities. Verify a bounded
  // shortlist against the detail records and put qualification before display.
  const today = new Date().toISOString().slice(0, 10);
  const signal = AbortSignal.timeout(7_000);
  const verified = await Promise.allSettled(candidates.slice(0, 12).map(async ({ id, priority }) => {
    const yacht = await getYachtDetail(id, signal);
    if ((yacht._id ?? yacht.id) !== id || !str(yacht.yachtName) || yacht.viewyacht_show === false) return null;
    if (!hasCaptainAndChef(yacht)) return null;
    const seasons = parseSeasons(yacht).filter(({ startDate, endDate, areas, charterType }) =>
      startDate && endDate && startDate <= endDate && endDate >= today && includesBvi(areas)
      && (allInclusiveTerms.test(charterType ?? "") || /^plus expenses$/i.test(charterType ?? "")));
    if (!seasons.length) return null;
    const allInclusive = seasons.some(({ charterType }) => allInclusiveTerms.test(charterType ?? ""));
    const confirmedReason = matchYacht(yacht, fit, allInclusive);
    let reason = confirmedReason;
    if (fit === "families" && allInclusive && !reason) {
      const policy = childPolicy(yacht);
      const excludesChildren = policy === false || /^(?:no\b|false\b|0$|adults?[\s-]+only\b|(?:children|kids)\s+(?:are\s+)?not\s+(?:allowed|permitted|welcome)\b)/i.test(String(policy ?? "").trim());
      if (!excludesChildren) reason = "All-inclusive option with a captain and chef. Confirm children’s age suitability with the crew.";
    }
    // Compare published four-guest USD rates on standard all-inclusive BVI seasons.
    const familyRate = fit === "families" ? Math.min(...seasons.flatMap((season) => {
      if (season.currency !== "USD" || !allInclusiveTerms.test(season.charterType ?? "")
        || /holiday|christmas|new year|easter|thanksgiving/i.test(`${season.title} ${season.category ?? ""}`)) return [];
      const rate = season.guestRates.find(({ guests }) => guests === 4)?.amount;
      return rate === undefined ? [] : [rate];
    })) : Infinity;
    return reason ? {
      yacht: { ...yacht, id, image: collectGallery(yacht).find(({ src }) => src.startsWith("https://"))?.src },
      reason, priority, confirmed: Boolean(confirmedReason), familyRate,
    } : null;
  }));

  return {
    matches: verified.flatMap((result) => result.status === "fulfilled" && result.value ? [result.value] : [])
      .sort((a, b) => Number(b.confirmed) - Number(a.confirmed) || a.familyRate - b.familyRate || b.priority - a.priority).slice(0, 6),
    incomplete: verified.some((result) => result.status === "rejected"),
  };
}
