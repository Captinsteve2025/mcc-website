import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import type { Match } from "./trip";
import { favouriteIds, favouriteKey } from "./favourites";

type ShortlistItem = Pick<Match, "id" | "name" | "rate" | "reason" | "managed" | "availability">;
const signingKey = () => process.env.MCC_CONCIERGE_SIGNING_KEY || process.env.CYA_API_KEY;
const signature = (key: string, value: string) => createHmac("sha256", key).update(value).digest();

export function signShortlist(matches: Match[], favourites = false) {
  const key = signingKey();
  if (!key || !matches.length) return null;
  const items: ShortlistItem[] = matches.map(({ id, name, rate, reason, managed, availability }) =>
    ({ id, name, rate, reason, managed, availability }));
  const value = Buffer.from(JSON.stringify({ items, favourites, expires: Date.now() + 86_400_000 })).toString("base64url");
  return `${value}.${signature(key, value).toString("base64url")}`;
}

export function readShortlist(token: unknown, favourites = false): ShortlistItem[] | null {
  const key = signingKey();
  if (!key || typeof token !== "string" || token.length > 6000) return null;
  const [value, hash, extra] = token.split(".");
  if (!value || !hash || extra !== undefined || !/^[\w-]{43}$/.test(hash)) return null;
  const actual = Buffer.from(hash, "base64url");
  const expected = signature(key, value);
  if (actual.toString("base64url") !== hash || actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    return decoded.expires >= Date.now() && (decoded.favourites === true) === favourites ? decoded.items : null;
  } catch {
    return null;
  }
}

// Public links have their own signing domain. They carry only catalogue keys
// and an expiry, never a trip, a private email snapshot or an enquiry reference.
export function shareFavourites(ids: string[]) {
  const key = signingKey();
  if (!key || !ids.length) return null;
  const payload = Buffer.from(JSON.stringify({ ids: ids.map(favouriteKey), expires: Date.now() + 7 * 86_400_000 })).toString("base64url");
  return payload + "." + signature(key, "share-v1:" + payload).toString("base64url");
}

export function readSharedFavourites(token: unknown) {
  const key = signingKey();
  if (!key || typeof token !== "string" || token.length > 600 || !/^[\w-]+\.[\w-]{43}$/.test(token)) return null;
  const [payload, hash] = token.split(".");
  const expected = signature(key, "share-v1:" + payload).toString("base64url");
  if (!timingSafeEqual(Buffer.from(hash), Buffer.from(expected))) return null;
  try {
    const { ids, expires } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return Number.isFinite(expires) && expires > Date.now() ? favouriteIds(ids) : null;
  } catch {
    return null;
  }
}
