import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { after } from "next/server";
import { isNonProductionVercel } from "./enquiry-environment";
import {
  consentValue, cookieValue, META_PIXEL_ID, META_SITE_ORIGIN, metaBrowserCookiePattern, metaClickCookiePattern,
} from "./meta-tracking";

export type MetaLeadKind = "charter-enquiry" | "concierge-availability" | "concierge-hold" | "yacht-hold";

function config() {
  const token = process.env.META_CONVERSIONS_API_ACCESS_TOKEN?.trim();
  const secret = process.env.META_EVENT_ID_SECRET?.trim();
  if (process.env.MCC_META_ENABLED !== "true" || !token || !secret || secret.length < 32) return undefined;
  const vercel = process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV);
  if (isNonProductionVercel()) return undefined;
  return { token, secret, local: !vercel, testCode: process.env.META_TEST_EVENT_CODE?.trim() || undefined };
}

export function metaEnabled() {
  return Boolean(config());
}

export function isMetaOrigin(origin: string | null) {
  return origin === META_SITE_ORIGIN
    || Boolean(config()?.local && origin && /^http:\/\/(?:localhost|127\.0\.0\.1):\d+$/.test(origin));
}

export function metaRequestHasConsent(request: Request) {
  return consentValue(request.headers.get("cookie") ?? "") === "granted";
}

function matchData(request: Request) {
  const cookies = request.headers.get("cookie") ?? "";
  const fbp = cookieValue(cookies, "_fbp");
  const fbc = cookieValue(cookies, "_fbc");
  const userAgent = request.headers.get("user-agent");
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim();
  return {
    fbp: fbp && metaBrowserCookiePattern.test(fbp) ? fbp : undefined,
    fbc: fbc && metaClickCookiePattern.test(fbc) ? fbc : undefined,
    client_ip_address: ip && isIP(ip) ? ip : undefined,
    client_user_agent: userAgent?.slice(0, 512),
  };
}

export function prepareMetaLead(request: Request, kind: MetaLeadKind, reference: string) {
  const settings = config();
  if (!settings || !isMetaOrigin(request.headers.get("origin")) || !metaRequestHasConsent(request)) return undefined;
  const id = createHmac("sha256", settings.secret).update(`${kind}:${reference.toLowerCase()}`).digest("hex");
  const userData = matchData(request);
  return {
    id,
    schedule() {
      if (!userData.fbp && !userData.fbc && !userData.client_ip_address) return;
      const event = {
        event_name: "Lead",
        event_id: id,
        event_time: Math.floor(Date.now() / 1000),
        action_source: "website",
        event_source_url: `${META_SITE_ORIGIN}/`,
        user_data: userData,
      };
      after(() => deliver(settings.token, event, settings.testCode));
    },
  };
}

async function deliver(token: string, event: Record<string, unknown>, testCode?: string) {
  // Preserve the original ID and timestamp if Meta times out or returns a transient error.
  const endpoint = `https://graph.facebook.com/v25.0/${META_PIXEL_ID}/events`;
  const body = JSON.stringify({ data: [event], test_event_code: testCode });
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise(resolve => setTimeout(resolve, 250 * 2 ** (attempt - 1)));
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(1500),
      });
      if (response.ok) {
        const result = await response.json();
        if (result.events_received === 1) return;
        break;
      }
      await response.body?.cancel();
      if (response.status !== 429 && response.status < 500) break;
    } catch {
      // Network failures can be retried with the same event ID.
    }
  }
  console.warn("[meta-capi] Lead delivery was not confirmed");
}
