import { randomBytes } from "node:crypto";
import { isMetaOrigin, metaEnabled, metaRequestHasConsent } from "@/lib/meta-server";
import { META_CONSENT_COOKIE, META_PIXEL_ID, metaEventIdPattern } from "@/lib/meta-tracking";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const url = new URL(request.url);
  const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };
  if (!metaEnabled() || !metaRequestHasConsent(request) || !isMetaOrigin(url.origin)
    || url.search || request.headers.get("sec-fetch-dest") !== "iframe") {
    return new Response(null, { status: 404, headers });
  }

  const nonce = randomBytes(16).toString("base64");
  const script = `
    const parentOrigin = location.origin;
    const pixelId = ${JSON.stringify(META_PIXEL_ID)};
    const eventIdPattern = ${metaEventIdPattern};
    const allowed = () => document.cookie.split(";").some(
      part => part.trim() === ${JSON.stringify(META_CONSENT_COOKIE + "=granted")}
    );
    function fbq() {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
      else fbq.queue.push(arguments);
    }
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    fbq.disablePushState = true;
    window.fbq = window._fbq = fbq;
    addEventListener("message", event => {
      if (event.origin !== parentOrigin || event.source !== parent || !allowed()) return;
      if (event.data?.name === "PageView") fbq("trackSingle", pixelId, "PageView");
      if (event.data?.name === "Lead" && typeof event.data.id === "string" && eventIdPattern.test(event.data.id)) {
        fbq("trackSingle", pixelId, "Lead", {}, { eventID: event.data.id });
      }
    });
    if (allowed()) {
      fbq("set", "autoConfig", false, pixelId);
      fbq("init", pixelId);
      const sdk = document.createElement("script");
      sdk.async = true;
      sdk.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.append(sdk);
      parent.postMessage("mcc-meta-ready", parentOrigin);
    }
  `;

  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>MCC</title></head><body><script nonce="${nonce}">${script}</script></body></html>`, {
    headers: {
      ...headers,
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": [
        "default-src 'none'",
        `script-src 'nonce-${nonce}' https://connect.facebook.net`,
        "connect-src https://www.facebook.com",
        "img-src https://www.facebook.com",
        "frame-ancestors 'self'",
        "base-uri 'none'",
        "form-action 'none'",
      ].join("; "),
      "X-Robots-Tag": "noindex",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
