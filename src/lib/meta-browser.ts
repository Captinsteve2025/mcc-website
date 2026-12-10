import {
  clickCookie, consentValue, cookieValue, META_CONSENT_COOKIE, META_FRAME_PATH, metaEventIdPattern,
  type MetaConsent, type MetaPixelEvent,
} from "./meta-tracking";

export const metaConsentChanged = "mcc-meta-consent-changed";
const maxAge = 60 * 60 * 24 * 90;
const sentLeads = new Set<string>();
let frame: HTMLIFrameElement | undefined;
let ready = false;
let pending: MetaPixelEvent[] = [];
let lastPath: string | undefined;

export function setMetaConsent(choice: MetaConsent) {
  document.cookie = `${META_CONSENT_COOKIE}=${choice}; Path=/; Secure; SameSite=Lax; Max-Age=${maxAge}`;
  if (choice === "denied") disconnectMeta();
  window.dispatchEvent(new Event(metaConsentChanged));
  try {
    // A storage notification lets other tabs re-read the shared consent cookie.
    localStorage.setItem(metaConsentChanged, crypto.randomUUID());
  } catch {
    // The cookie is the source of truth. Tabs also recheck when brought into view.
  }
}

function disconnectMeta() {
  frame?.remove();
  frame = undefined;
  ready = false;
  pending = [];
  for (const name of ["_fbp", "_fbc"]) {
    document.cookie = `${name}=; Path=/; Secure; Max-Age=0`;
    if (location.hostname === "www.mycaribbeancharters.com") {
      document.cookie = `${name}=; Domain=mycaribbeancharters.com; Path=/; Secure; Max-Age=0`;
    }
  }
}

export function stopMetaIfDenied() {
  if (consentValue(document.cookie) !== "granted") {
    disconnectMeta();
  }
}

function flush() {
  if (!ready || !frame || consentValue(document.cookie) !== "granted") return;
  for (const event of pending) frame.contentWindow?.postMessage(event, location.origin);
  pending = [];
}

export function receiveMetaFrame(event: MessageEvent) {
  if (event.origin !== location.origin || !frame || event.source !== frame.contentWindow || event.data !== "mcc-meta-ready") return;
  ready = true;
  flush();
}

function send(event: MetaPixelEvent) {
  if (consentValue(document.cookie) !== "granted") return;
  if (!frame) {
    frame = document.createElement("iframe");
    frame.hidden = true;
    frame.title = "Meta advertising measurement";
    frame.referrerPolicy = "no-referrer";
    frame.src = META_FRAME_PATH;
    document.body.append(frame);
  }
  pending.push(event);
  flush();
}

export function trackMetaPageView(path: string) {
  if (consentValue(document.cookie) !== "granted") return;
  const fbc = clickCookie(new URL(location.href), Date.now());
  if (fbc && cookieValue(document.cookie, "_fbc")?.split(".").at(-1) !== fbc.split(".").at(-1)) {
    document.cookie = `_fbc=${fbc}; Path=/; Secure; SameSite=Lax; Max-Age=${maxAge}`;
  }
  if (lastPath === path) return;
  lastPath = path;
  send({ name: "PageView" });
}

export function trackMetaLead(id: unknown) {
  if (typeof id !== "string" || !metaEventIdPattern.test(id) || consentValue(document.cookie) !== "granted" || sentLeads.has(id)) return;
  try {
    if (sessionStorage.getItem(`mcc-meta-lead:${id}`)) return;
    sessionStorage.setItem(`mcc-meta-lead:${id}`, "1");
  } catch {
    // The in-memory guard still covers repeated handling in this document.
  }
  sentLeads.add(id);
  send({ name: "Lead", id });
}
