import "server-only";

import { getYachtDetail } from "./cya";
import { CYA_YACHT_ID_PATTERN } from "./hold-request";
import { managedYachts } from "./managed-yachts";

export async function resolveEnquiryYacht(input: unknown) {
  if (typeof input !== "string") return null;
  const managed = managedYachts.find(yacht => yacht.slug === input);
  if (managed) return { id: managed.slug, name: managed.name };
  if (!CYA_YACHT_ID_PATTERN.test(input)) return null;
  try {
    const yacht = await getYachtDetail(input);
    const name = typeof yacht.yachtName === "string" ? yacht.yachtName.replace(/\s+/g, " ").trim().slice(0, 100) : "";
    return name ? { id: input, name } : null;
  } catch {
    return null;
  }
}
