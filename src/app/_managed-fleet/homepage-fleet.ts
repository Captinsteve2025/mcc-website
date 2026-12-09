import { getYachtDetail, type Yacht } from "@/lib/cya";
import { mccFleetRegister } from "@/lib/mcc-fleet-register";
import { collectGallery, lengthWithUnit, parseCrew, parseSeasons, str } from "@/lib/yacht-detail";

const virginIslands = new Set([
  "Caribbean Virgin Islands (BVI)",
  "Caribbean Virgin Islands (US)",
  "Caribbean Virgin Islands (US/BVI)",
]);
const cyaLengthUnits: Record<string, string> = {
  ft: "ft",
  feet: "ft",
  m: "m",
  meter: "m",
  meters: "m",
  metre: "m",
  metres: "m",
};

type FleetEntry = (typeof mccFleetRegister)[number];

function positiveNumber(value: unknown): number {
  return typeof value === "number" || typeof value === "string" ? Number(value) : NaN;
}

function isIsoDate(value: string | null): value is string {
  return value !== null && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value));
}

function readRate(yacht: Yacht, today: string) {
  const pricedSeasons = Array.isArray(yacht.seasons) ? yacht.seasons.filter((season) => {
    const price = positiveNumber(season?.base_price);
    const currency = str(season?.currency);
    return Number.isFinite(price) && price > 0 && currency !== null && /^[A-Z]{3}$/.test(currency);
  }) : [];

  return parseSeasons({ seasons: pricedSeasons })
    .filter((season) => {
      const { startDate, endDate, areas, charterType } = season;
      return isIsoDate(startDate) && isIsoDate(endDate) && startDate <= endDate && endDate >= today
        && areas.some((area) => virginIslands.has(area.trim()))
        && charterType !== null && /^(?:(?:all )?inclusive|plus expenses)$/i.test(charterType);
    })
    .sort((a, b) => (a.startDate ?? "").localeCompare(b.startDate ?? ""))[0];
}

function toCard(yacht: Yacht, entry: FleetEntry, today: string) {
  const name = str(yacht.yachtName);
  const builder = str(yacht.builder_name ?? yacht.builder);
  const units = str(yacht.units ?? yacht.lenght_unit ?? yacht.length_unit);
  const length = units ? lengthWithUnit(yacht) : null;
  const unit = cyaLengthUnits[units?.toLowerCase() ?? ""];
  const image = collectGallery(yacht).find(({ src }) => src.startsWith("https://"));
  const guests = positiveNumber(yacht.pax);
  const cabins = positiveNumber(yacht.cabins);
  const crew = parseCrew(yacht);
  const rate = readRate(yacht, today);

  if ((yacht._id ?? yacht.id) !== entry.cyaId || yacht.viewyacht_show === false
    || name?.toUpperCase() !== entry.name || builder?.toLowerCase() !== entry.builder.toLowerCase()
    || !length || length.value <= 0 || !unit || !image || !rate?.price
    || !Number.isSafeInteger(guests) || guests <= 0 || !Number.isSafeInteger(cabins) || cabins <= 0
    || !crew.some(({ role }) => /\bcaptain\b/i.test(role)) || !crew.some(({ role }) => /\bchef\b/i.test(role))
    || crew.length < 2) {
    return null;
  }

  return {
    id: entry.cyaId,
    name,
    image: image.src,
    length: `${length.value} ${unit}`,
    guests,
    cabins,
    rate: rate.price,
  };
}

export async function getHomepageFleet(signal: AbortSignal) {
  const today = new Date().toISOString().slice(0, 10);
  const eligible = mccFleetRegister.filter((entry) => entry.homepage);
  const cards = [];
  for (const management of ["full-management", "management-lite"]) {
    const entries = eligible.filter((entry) => entry.management === management);
    const results = await Promise.allSettled(entries.map(async (entry) => toCard(await getYachtDetail(entry.cyaId, signal), entry, today)));
    for (const [index, result] of results.entries()) {
      if (result.status === "fulfilled" && result.value) {
        cards.push(result.value);
      } else if (result.status === "rejected" && !signal.aborted) {
        console.warn("[homepage fleet] CYA yacht unavailable", { id: entries[index].cyaId });
      }
    }
    if (cards.length >= 4 || signal.aborted) break;
  }
  return cards.slice(0, 4);
}
