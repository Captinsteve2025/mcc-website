import { expect, test, type Page } from "@playwright/test";

type AnalyticsEvent = { name: string; data?: Record<string, string> };
type AnalyticsWindow = Window & { mccEvents: AnalyticsEvent[]; mccTrackingReady: boolean };

async function recordEvents(page: Page, initiallyReady = true) {
  await page.route("**/_vercel/insights/script.js*", route => route.fulfill({ contentType: "application/javascript", body: "" }));
  await page.addInitScript(ready => {
    const captured: AnalyticsEvent[] = [];
    const browser = window as unknown as AnalyticsWindow;
    browser.mccEvents = captured;
    browser.mccTrackingReady = ready;
    function record(command: string, event: AnalyticsEvent) {
      if (command === "event") captured.push({ name: event.name, data: event.data });
    }
    Object.defineProperty(window, "va", {
      configurable: true,
      get: () => browser.mccTrackingReady ? record : undefined,
      set: () => {},
    });
  }, initiallyReady);
}

function events(page: Page) {
  return page.evaluate(() => (window as unknown as AnalyticsWindow).mccEvents);
}

test("delivers form visibility and start events in order when analytics initializes late", async ({ page }) => {
  await recordEvents(page, false);
  await page.goto("/request-my-yacht-proposal");
  const form = page.getByRole("form", { name: "Charter enquiry" });
  await form.getByLabel("Full name").click();
  expect(await events(page)).toEqual([]);
  await page.evaluate(() => { (window as unknown as AnalyticsWindow).mccTrackingReady = true; });
  await expect.poll(() => events(page)).toEqual(["viewed", "started"].map(step => ({
    name: `web_form_${step}`, data: { form_type: "charter_enquiry" },
  })));
});

test("tracks enquiry visibility, start, failure and confirmed retry without form data", async ({ page }) => {
  await recordEvents(page);
  let submissions = 0;
  await page.route("**/api/yacht-enquiries", route => {
    submissions++;
    return submissions === 1
      ? route.fulfill({ status: 503, json: { saved: false } })
      : route.fulfill({ json: { saved: true, reference: "fixture-enquiry", emailPending: true } });
  });
  await page.goto("/request-my-yacht-proposal");
  const form = page.getByRole("form", { name: "Charter enquiry" });
  await form.scrollIntoViewIfNeeded();
  await expect.poll(() => events(page)).toEqual([{ name: "web_form_viewed", data: { form_type: "charter_enquiry" } }]);
  await form.getByLabel("Cruising area").selectOption({ label: "British Virgin Islands" });
  await form.getByLabel("Charter type").selectOption("crewed");
  await form.getByLabel("Number of guests").fill("6");
  await form.getByLabel("Full name").fill("Fixture Visitor");
  await form.getByLabel("Email address").fill("fixture@example.test");
  await form.getByRole("checkbox", { name: /I agree/ }).check();
  await form.getByRole("button", { name: "Send enquiry" }).click();
  await form.getByRole("button", { name: "Retry enquiry" }).click();
  await expect(page.getByRole("heading", { name: "Your enquiry is in" })).toBeVisible();
  expect(await events(page)).toEqual(["viewed", "started", "submitted", "failed", "submitted", "accepted"].map(step => ({
    name: `web_form_${step}`, data: { form_type: "charter_enquiry" },
  })));
});

test("tracks concierge matches and counts a saved shortlist once across an email retry", async ({ page }) => {
  await recordEvents(page);
  await page.route("**/api/charter-concierge/search", route => route.fulfill({ json: {
    matches: [{ id: "aaaaaaaaaaaaaaaaaaaaaaaa", name: "Fixture yacht", image: null, rate: "Rates on request", availability: "To be confirmed", reason: "Fixture match" }],
    shortlist: "fixture-shortlist", partial: false, clarifyAge: false,
  } }));
  const references: string[] = [];
  await page.route("**/api/charter-concierge/requests", route => {
    const { reference } = route.request().postDataJSON();
    references.push(reference);
    return route.fulfill({ json: { saved: true, reference, emailPending: references.length === 1 } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Start Planning", exact: true }).click();
  const panel = page.getByRole("dialog");
  await panel.getByRole("button", { name: /British Virgin Islands/ }).click();
  await panel.getByRole("button", { name: "6 guests", exact: true }).click();
  await panel.getByRole("button", { name: "Email initial recommendations" }).click();
  await panel.getByRole("textbox", { name: "Email address" }).fill("fixture@example.test");
  await panel.getByRole("button", { name: "Continue" }).click();
  await panel.getByRole("button", { name: "Send shortlist" }).click();
  await panel.getByRole("button", { name: "Retry email delivery" }).click();
  await expect(panel.getByText("Your shortlist is on its way.")).toBeVisible();
  expect(references[0]).toMatch(/^[a-f0-9-]{36}$/);
  expect(references).toEqual([references[0], references[0]]);
  const recorded = await events(page);
  expect(recorded.filter(event => event.name.startsWith("concierge_"))).toEqual([
    { name: "concierge_opened", data: { source: "site" } },
    { name: "concierge_search_started" },
    { name: "concierge_initial_results_viewed", data: { count: 1, partial: false } },
    { name: "concierge_search_finished", data: { outcome: "matches" } },
    { name: "concierge_results_exhausted", data: { count: 1 } },
  ]);
  expect(recorded.filter(event => event.data?.form_type === "concierge_shortlist")).toEqual(
    ["viewed", "started", "submitted", "accepted"].map(step => ({ name: `web_form_${step}`, data: { form_type: "concierge_shortlist" } })),
  );
});
