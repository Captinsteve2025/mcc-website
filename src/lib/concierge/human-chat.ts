import { MCC_ORIGIN } from "../seo";
import { advisorPath } from "./favourites";

const portal = "46237393";
export const chatFrameUrl = advisorPath + "?mcc_chat=1";
const scriptUrl = "https://js.hs-scripts.com/" + portal + ".js";

type Conversations = {
  on?(event: "conversationStarted", callback: () => void): void;
  widget: { status(): { loaded: boolean }; open(): void; load?(options: { widgetOpen: true }): void };
};

type ChatWindow = Window & {
  HubSpotConversations?: Conversations;
  hsConversationsSettings?: { inlineEmbedSelector: string; loadImmediately: boolean; disableInitialInputFocus: boolean };
  hsConversationsOnReady?: Array<() => void>;
};

export function onAdvisor() {
  return typeof window !== "undefined" && window.self === window.top &&
    location.origin === MCC_ORIGIN && location.pathname === advisorPath;
}

export function requestBrokerChat(sdk: Conversations | undefined, approved: boolean, hostname: string) {
  if (!approved || hostname !== "www.mycaribbeancharters.com") return false;
  try {
    if (!sdk?.widget.status().loaded) return false;
    sdk.widget.open();
    return true;
  } catch {
    return false;
  }
}

// If GTM already installed a widget, reuse the MCC instance or fail closed.
// Never start a second loader or hand a visitor to a different portal.
export function existingChat() {
  if (!onAdvisor()) return "blocked";
  const sdk = (window as ChatWindow).HubSpotConversations;
  const loaders = document.querySelectorAll<HTMLScriptElement>('script#hs-script-loader, script[src*=".hs-scripts.com/"]');
  const messages = document.getElementById("hubspot-messages-loader");
  if (!loaders.length && !messages && !sdk && !document.getElementById("hubspot-messages-iframe-container")) return "absent";
  const account = messages?.dataset.hsjsPortal;
  if ((account && account !== portal) || loaders.length > 1) return "blocked";
  if (loaders.length ? loaders[0].src.split("?")[0] !== scriptUrl : account !== portal) return "blocked";
  return requestBrokerChat(sdk, true, location.hostname) ? "opened" : "blocked";
}

// Called only after a visitor requests HubSpot. Removing the frame disposes
// the SDK, so it cannot keep running on subsequent client-side navigations.
export function loadChatFrame(frame: HTMLIFrameElement, ready: () => void, failed: () => void, started?: () => void, progress?: () => void) {
  const target = frame.contentWindow as ChatWindow | null;
  if (!onAdvisor() || !target || target.location.href !== MCC_ORIGIN + chatFrameUrl ||
    !target.document.getElementById("broker") || target.hsConversationsSettings) return failed();

  target.hsConversationsSettings = { inlineEmbedSelector: "#broker", loadImmediately: false, disableInitialInputFocus: true };
  target.hsConversationsOnReady = [() => {
    if (!frame.isConnected || !onAdvisor()) return;
    try {
      const sdk = target.HubSpotConversations;
      if (!sdk?.widget.load) return failed();
      // Optional SDK event: record only a genuine conversation start, never the payload.
      try { sdk.on?.("conversationStarted", () => { if (frame.isConnected && onAdvisor()) started?.(); }); } catch { /* Analytics must not prevent chat. */ }
      progress?.();
      sdk.widget.load({ widgetOpen: true });
      let foundWidget = false;
      const poll = target.setInterval(() => {
        if (!frame.isConnected || !onAdvisor()) return target.clearInterval(poll);
        if (!foundWidget) {
          const widget = target.document.querySelector("#broker iframe, #hubspot-messages-iframe-container iframe");
          if (!widget) return;
          foundWidget = true;
          progress?.();
          widget.addEventListener("load", () => progress?.(), { once: true });
        }
        if (requestBrokerChat(sdk, true, location.hostname)) {
          target.clearInterval(poll);
          ready();
        }
      }, 150);
    } catch {
      failed();
    }
  }];
  const script = target.document.createElement("script");
  script.id = "hs-script-loader";
  script.async = true;
  script.referrerPolicy = "no-referrer";
  script.src = scriptUrl;
  script.onerror = failed;
  target.document.head.append(script);
}
