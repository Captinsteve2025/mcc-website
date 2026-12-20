import { yachtIdPattern } from "./trip";

export const favouriteLimit = 6;
export const advisorPath = "/bvi-charter-advisor";
export const shortlistPath = advisorPath + "/shortlist";
export const holdNotice = "A request for MCC to check and arrange a provisional courtesy hold, subject to confirmation.";

// The MCC-managed pages map to their CYA records. Never treat editorial
// slugs or demo catalogue IDs as CYA IDs.
export function favouriteKey(id: unknown) {
  return typeof id === "string" && yachtIdPattern.test(id) ? "cya:" + id.toLowerCase() : null;
}

export function favouriteIds(value: unknown): string[] | null {
  if (!Array.isArray(value) || !value.length || value.length > favouriteLimit) return null;
  if (!value.every(key => typeof key === "string" && /^cya:[0-9a-f]{24}$/.test(key))) return null;
  return new Set(value).size === value.length ? value.map(key => key.slice(4)) : null;
}
