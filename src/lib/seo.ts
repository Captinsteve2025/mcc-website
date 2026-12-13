export const MCC_ORIGIN = "https://www.mycaribbeancharters.com";
export const MCC_ORGANIZATION_ID = `${MCC_ORIGIN}/#organization`;

/** Primary URLs are slashless except for the origin root. */
export function canonicalUrl(path: `/${string}`): string {
  const url = new URL(MCC_ORIGIN);
  const pathname = path.split(/[?#]/, 1)[0];
  url.pathname = pathname.replace(/\/+$/, "") || "/";
  return url.href;
}
