// The SDK must already be loaded by a consent-aware, approved integration.
// Do not load tracking, identify an anonymous visitor or send a transcript here.
type Conversations = {
  widget: { status(): { loaded: boolean }; open(): void };
};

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

export function tryHumanChat() {
  const browser = window as Window & { HubSpotConversations?: Conversations };
  // Keep disabled until consent, targeting and Inbox delivery have been reviewed.
  return requestBrokerChat(browser.HubSpotConversations, false, browser.location.hostname);
}
