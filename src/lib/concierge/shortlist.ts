import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import type { Match } from "./trip";

type ShortlistItem = Pick<Match, "id" | "name" | "rate" | "reason" | "managed" | "availability">;
const signingKey = () => process.env.MCC_CONCIERGE_SIGNING_KEY || process.env.CYA_API_KEY;
const signature = (key: string, value: string) => createHmac("sha256", key).update(value).digest();

export function signShortlist(matches: Match[]) {
  const key = signingKey();
  if (!key || !matches.length) return null;
  const items: ShortlistItem[] = matches.map(({ id, name, rate, reason, managed, availability }) =>
    ({ id, name, rate, reason, managed, availability }));
  const value = Buffer.from(JSON.stringify({ items, expires: Date.now() + 86_400_000 })).toString("base64url");
  return `${value}.${signature(key, value).toString("base64url")}`;
}

export function readShortlist(token: unknown): ShortlistItem[] | null {
  const key = signingKey();
  if (!key || typeof token !== "string" || token.length > 6000) return null;
  const [value, hash, extra] = token.split(".");
  if (!value || !hash || extra !== undefined) return null;
  const actual = Buffer.from(hash, "base64url");
  const expected = signature(key, value);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    return decoded.expires >= Date.now() ? decoded.items : null;
  } catch {
    return null;
  }
}
