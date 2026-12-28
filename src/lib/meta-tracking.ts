export const META_PIXEL_ID = "2966243653469550";
export const META_SITE_ORIGIN = "https://www.mycaribbeancharters.com";
export const META_CONSENT_COOKIE = "__Host-mcc-meta-consent";
export const META_FRAME_PATH = "/api/meta-pixel";
export const META_PREFERENCES_SLOT = "mcc-meta-preferences-slot";

export const metaEventIdPattern = /^[a-f0-9]{64}$/;
const clickIdPattern = /^[A-Za-z0-9_-]{20,300}$/;
export const metaAdSources = ["facebook", "instagram", "meta", "fb", "ig"];
export const paidAdMedia = ["paid", "paid_social", "paid-social", "paidsocial", "cpc", "ppc", "cpm"];
export const metaClickCookiePattern = /^fb\.1\.\d{13}\.[A-Za-z0-9_-]{20,300}$/;
export const metaBrowserCookiePattern = /^fb\.\d+\.\d{13}\.\d{1,20}$/;

export type MetaConsent = "granted" | "denied";
export type MetaPixelEvent = { name: "PageView" } | { name: "Lead"; id: string };

export function cookieValue(cookies: string, name: string) {
  const prefix = `${name}=`;
  return cookies.split(";").map(part => part.trim()).find(part => part.startsWith(prefix))?.slice(prefix.length);
}

export function consentValue(cookies: string): MetaConsent | undefined {
  const value = cookieValue(cookies, META_CONSENT_COOKIE);
  return value === "granted" || value === "denied" ? value : undefined;
}

export function clickCookie(url: URL, now: number) {
  const ids = url.searchParams.getAll("fbclid");
  if (ids.length === 1 && clickIdPattern.test(ids[0])) return `fb.1.${now}.${ids[0]}`;
}

export function isMetaAdArrival(url: URL) {
  const source = url.searchParams.get("utm_source")?.trim().toLowerCase() ?? "";
  const medium = url.searchParams.get("utm_medium")?.trim().toLowerCase() ?? "";
  return metaAdSources.includes(source) && paidAdMedia.includes(medium);
}
