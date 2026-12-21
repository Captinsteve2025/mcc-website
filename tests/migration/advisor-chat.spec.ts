import { expect, test, type Page } from "@playwright/test";
import { browserOrigins } from "../fixtures/browser-origins";
import { MCC_ORIGIN } from "../../src/lib/seo";

const path = "/bvi-charter-advisor";
const loader = "https://js.hs-scripts.com/46237393.js";
const frame = 'iframe[title="Live chat with MCC"]';
const simulatedSdk = `
  const slot = document.querySelector(window.hsConversationsSettings.inlineEmbedSelector);
  const listeners = {};
  window.HubSpotConversations = { on(name, callback) { listeners[name] = callback; }, widget: {
    load({widgetOpen}) {
      if (widgetOpen && !window.hsConversationsSettings.loadImmediately) {
        // HubSpot supplies the nested iframe without an intrinsic chat size.
        // An unstyled iframe uses the browser default of 300 by 150 pixels.
        const wrapper = document.createElement('div');
        wrapper.className = 'hs-conversations-inline';
        const widget = document.createElement('iframe');
        widget.title = 'Fixture conversation';
        widget.srcdoc = '<body style="margin:0;display:flex;flex-direction:column;height:100vh">' +
          '<header style="background:#165766;color:white;padding:22px">Test conversation</header>' +
          '<p style="padding:20px;flex:1;min-height:110px">Review the chat privacy notice before continuing.</p>' +
          '<button style="min-height:44px">Continue to chat</button></body>';
        wrapper.append(widget);
        slot.append(wrapper);
      }
    },
    status: () => ({loaded: !!slot.querySelector('iframe')}),
    open() { slot.dataset.opened = 'yes'; }
  }};
  for (const callback of window.hsConversationsOnReady) callback();
`;

// Simulate the production origin with local fixture responses. No external
// script, live website, Inbox, analytics endpoint or form receives a request.
async function expert(page: Page, script = simulatedSdk) {
  const requests: string[] = [];
  await page.route("**/*", async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (req.method() !== "GET") return route.abort();
    if (url.href === loader) {
      requests.push(req.url());
      return script ? route.fulfill({ contentType: "application/javascript", body: script }) : route.abort();
    }
    if (url.origin !== MCC_ORIGIN) return route.abort();
    // The local HTTP replay lacks the HTTPS browser's fetch metadata.
    const nested = req.isNavigationRequest() && req.frame().parentFrame() === page.mainFrame();
    const response = await route.fetch({
      url: browserOrigins.default + url.pathname + url.search,
      headers: nested ? { "sec-fetch-site": "same-origin", "sec-fetch-dest": "iframe" } : undefined,
      maxRedirects: 0,
    });
    await route.fulfill({ response });
  });
  await page.goto(MCC_ORIGIN + path + "?utm_source=facebook&utm_campaign=sailing");
  await page.getByRole("button", { name: "Talk to a Charter Expert" }).click();
  await expect(page.getByRole("form", { name: "Charter enquiry" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Request a charter proposal" })).toBeVisible();
  await expect(page.getByText("Andrea Gonzalez", { exact: true })).toBeVisible();
  const portrait = page.locator('img[src="/images/advisor/andrea-gonzalez.webp"]');
  await expect(portrait).toBeVisible();
  await expect.poll(() => portrait.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByText("CYBA Charter Broker | Co-Founder, MCC", { exact: true })).toBeVisible();
  await expect(page.locator(frame)).toHaveCount(0);
  expect(requests).toHaveLength(0);
  return requests;
}

test("the chat frame runs only after consent, excludes trip data and closes without losing a draft", async ({ page, isMobile }, testInfo) => {
  const requests = await expert(page);
  for (const width of isMobile ? [320, 390] : [1440, 768]) {
    await page.setViewportSize({ width, height: 844 });
    const dialog = page.getByRole("dialog");
    const open = dialog.getByRole("button", { name: "Start a live chat" });
    await expect(open).toBeInViewport();
    expect(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    await testInfo.attach("chat-choice-" + width, { body: await page.screenshot({ scale: "css" }), contentType: "image/png" });
  }
  await page.getByRole("button", { name: "Request a charter proposal" }).click();
  const name = page.getByLabel("Full name");
  await name.fill("Fixture Guest");
  await page.getByRole("button", { name: "Back to contact options" }).click();
  await expect(page.getByRole("form", { name: "Charter enquiry" })).toHaveCount(0);
  expect(requests).toHaveLength(0);
  await page.getByRole("button", { name: "Start a live chat" }).click();
  const chat = page.frameLocator(frame);
  await expect(chat.locator("#broker")).toHaveAttribute("data-opened", "yes");
  await expect(page.locator(frame)).toHaveAttribute("src", path + "?mcc_chat=1");
  await expect(page.locator(frame)).toHaveAttribute("aria-hidden", "false");
  const events = () => page.evaluate(() => (window as Window & { dataLayer?: { event?: string }[] }).dataLayer?.map(item => item.event) ?? []);
  expect(await events()).toContain("mcc_advisor_chat_clicked");
  expect(await events()).toContain("mcc_advisor_chat_opened");
  expect(await events()).not.toContain("mcc_advisor_chat_started");
  await expect(page.locator(frame)).toBeInViewport();
  for (const width of isMobile ? [320, 390] : [768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const nested = chat.locator("#broker iframe");
    await expect.poll(async () => nested.evaluate(node => {
      const box = node.getBoundingClientRect();
      return Math.max(Math.abs(innerWidth - box.width), Math.abs(innerHeight - box.height));
    })).toBeLessThanOrEqual(1); // Fractional viewport pixels can round differently across engines.
    const proceed = chat.frameLocator("#broker iframe").getByRole("button", { name: "Continue to chat" });
    await proceed.scrollIntoViewIfNeeded();
    await expect(proceed).toBeInViewport({ ratio: 0.95 });
  }
  await expect(chat.locator("form, input, #mcc-gtm")).toHaveCount(0);
  await expect(page.locator('script[src*="hs-scripts"]')).toHaveCount(0);
  expect(requests).toEqual([loader]);
  await page.getByRole("button", { name: "Close chat" }).click();
  await expect(page.locator(frame)).toHaveCount(0);
  await page.getByRole("button", { name: "Request a charter proposal" }).click();
  await expect(name).toHaveValue("Fixture Guest");
  await page.getByRole("button", { name: "Back to contact options" }).click();
  await page.getByRole("button", { name: "Start a live chat" }).click();
  await expect(chat.locator("#broker")).toHaveAttribute("data-opened", "yes");
  await page.getByRole("button", { name: "Back to Advisor" }).click();
  await expect(page.locator(frame)).toHaveCount(0);
});

test("an inactive chatflow times out without a blank panel or delayed takeover", async ({ page }) => {
  await page.clock.install();
  const requests = await expert(page, "/* No matching chatflow */");
  await page.getByRole("button", { name: "Start a live chat" }).click();
  await expect(page.getByText(/Connecting you to our charter team/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Request a charter proposal" })).toBeVisible();
  await expect.poll(() => requests.length).toBe(1);
  await page.clock.fastForward(16_000);
  await expect(page.getByRole("button", { name: "Restart connection" })).toBeVisible();
  await page.clock.fastForward(15_000);
  await expect(page.getByText(/Live chat is unavailable/)).toBeVisible();
  await expect(page.locator(frame)).toHaveCount(0);
  expect(requests).toEqual([loader]);
});

test("a slow connection can restart with a fresh frame and full time budget", async ({ page }) => {
  await page.clock.install();
  const requests = await expert(page, "/* Waiting for the SDK */");
  await page.getByRole("button", { name: "Start a live chat" }).click();
  await expect.poll(() => requests.length).toBe(1);
  await page.clock.fastForward(16_000);
  await page.route(loader, route => route.fulfill({
    contentType: "application/javascript", body: "document.getElementById('broker').dataset.waiting = 'yes'; setTimeout(() => {" + simulatedSdk + "}, 17000);",
  }));
  await page.getByRole("button", { name: "Restart connection" }).click();
  await expect(page.locator(frame)).toHaveCount(1);
  await expect(page.frameLocator(frame).locator("#broker")).toHaveAttribute("data-waiting", "yes");
  await page.clock.fastForward(16_000);
  await expect(page.getByText(/Connecting you to our charter team/)).toBeVisible();
  await page.clock.fastForward(2000);
  await expect(page.frameLocator(frame).locator("#broker")).toHaveAttribute("data-opened", "yes");
  await expect(page.locator(frame)).toHaveCount(1);
});

test("progress keeps a slow widget alive past 30 seconds", async ({ page }) => {
  test.setTimeout(75_000);
  const staged = simulatedSdk.replace("for (const callback", `
    const widget = window.HubSpotConversations.widget;
    const load = widget.load;
    widget.load = options => setTimeout(() => load(options), 18000);
    for (const callback`);
  await expert(page, "setTimeout(() => {" + staged + "}, 18000);");
  await page.getByRole("button", { name: "Start a live chat" }).click();
  await expect(page.frameLocator(frame).locator("#broker")).toHaveAttribute("data-opened", "yes", { timeout: 55_000 });
});

test("blocked chat leaves the form, phone and email usable", async ({ page }) => {
  const requests = await expert(page, "");
  await page.getByRole("button", { name: "Start a live chat" }).click();
  await expect(page.getByText(/Live chat is unavailable/)).toBeVisible();
  await expect(page.locator(frame)).toHaveCount(0);
  await page.getByRole("button", { name: "Request a charter proposal" }).click();
  await expect(page.getByRole("form", { name: "Charter enquiry" })).toBeVisible();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator('a[href^="tel:"]').first()).toBeVisible();
  await expect(dialog.locator('a[href^="mailto:"]').first()).toBeVisible();
  expect(requests).toEqual([loader]);
});

test("an existing MCC loader is used once, an unrelated portal cannot receive the chat", async ({ page }) => {
  const requests = await expert(page);
  await page.evaluate(() => {
    const tag = document.createElement("script");
    tag.id = "hubspot-messages-loader";
    tag.dataset.hsjsPortal = "123";
    document.head.append(tag);
    Object.assign(window, { HubSpotConversations: { widget: {
      status: () => ({ loaded: true }),
      open: () => { document.title = "Existing chat opened"; },
    } } });
  });
  await page.getByRole("button", { name: "Start a live chat" }).click();
  await expect(page.getByText(/Live chat is unavailable/)).toBeVisible();
  await page.locator("#hubspot-messages-loader").evaluate(el => el.setAttribute("data-hsjs-portal", "46237393"));
  await page.getByRole("button", { name: "Try chat again" }).click();
  await expect(page).toHaveTitle("Existing chat opened");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(requests).toHaveLength(0);
});

test("the frame cannot be launched by a direct request or on Preview", async ({ page, request }) => {
  expect((await request.get("/api/advisor-chat")).status()).toBe(404);
  await page.goto(path + "?mcc_chat=1");
  await page.getByRole("button", { name: "Talk to a Charter Expert" }).click();
  await expect(page.getByText(/Live chat is offline/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Start a live chat" })).toBeDisabled();
  await expect(page.locator(frame)).toHaveCount(0);
});
