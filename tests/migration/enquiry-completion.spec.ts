import { expect, test, type Locator, type Page } from "@playwright/test";

const trainingForm = "Training enquiry";
const trainingEndpoint = "/api/training-enquiries";
const programmes = [
  { slug: "day-skipper", hash: "#enquire", button: "Enquire Now" },
  { slug: "day-skipper-st-martin", hash: "#contact", button: "Enquire about training" },
  { slug: "offshore-passages", hash: "#enquire", button: "Enquire Now" },
  { slug: "owner-program", hash: "#enquire", button: "Request Program Details" },
  { slug: "nauticed/bareboat-charter-master", hash: "#enquire" },
  { slug: "nauticed/captain-rank", hash: "#enquire" },
  { slug: "nauticed/catamaran-sailing-confidence", hash: "#enquire" },
  { slug: "nauticed/skipper-large-powerboat", hash: "#enquire" },
  { slug: "nauticed/slc-license", hash: "#enquire" },
] as const;

async function enquiryLink(page: Page, width: number) {
  if (width >= 640) return page.getByRole("banner").getByRole("link", { name: "Enquire Now", exact: true });
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  return page.getByRole("dialog", { name: "Site navigation" }).getByRole("link", { name: "Enquire Now", exact: true });
}

async function fillTraining(form: Locator) {
  await form.getByLabel("First Name").fill("Casey");
  await form.getByLabel("Last Name").fill("Example");
  await form.getByLabel("Email", { exact: true }).fill("casey@example.test");
  await form.getByRole("checkbox", { name: /may contact me/ }).check();
}

async function expectNoOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
}

for (const width of [1440, 768, 390, 320]) {
  test(`training enquiry validates, retries and confirms at ${width}px`, async ({ page, isMobile }, testInfo) => {
    test.skip(Boolean(isMobile) !== (width <= 390), "Run at the matching desktop or mobile device profile");
    await page.setViewportSize({ width, height: 900 });

    const posts: Record<string, unknown>[] = [];
    await page.route(`**${trainingEndpoint}`, async route => {
      const payload = route.request().postDataJSON();
      posts.push(payload);
      await route.fulfill(posts.length === 1
        ? { status: 502, json: { error: "Simulated provider failure" } }
        : { json: { reference: payload.reference } });
    });

    expect((await page.goto("/training", { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
    const link = await enquiryLink(page, width);
    await expect(link).toHaveAttribute("href", "#contact");
    await link.click();
    await expect(page).toHaveURL(/\/training#contact$/);
    const form = page.getByRole("form", { name: trainingForm });
    await expect(form).toBeVisible();
    const submit = form.getByRole("button", { name: "Submit Enquiry" });
    await submit.click();
    await expect(form.getByLabel("First Name")).toBeFocused();
    expect(posts).toHaveLength(0);

    await fillTraining(form);
    await form.getByLabel("Programme Interest").selectOption("slc-license");
    await form.getByLabel("Message (optional)").fill("I would like to ask about practical assessment.");
    await expectNoOverflow(page);
    await page.locator("#contact").screenshot({
      path: testInfo.outputPath(`training-${width}.png`),
      animations: "disabled",
      scale: "css",
      style: "header { visibility: hidden }",
    });

    await submit.click();
    await expect(form.getByRole("alert")).toContainText("Please try again");
    await expect(form.getByLabel("First Name")).toHaveValue("Casey");
    await expect(form.getByRole("link", { name: "bookings@mycaribbeancharters.com" })).toHaveAttribute("href", "mailto:bookings@mycaribbeancharters.com");
    await submit.click();
    await expect(page.getByRole("status").filter({ hasText: "Your training enquiry has been sent" })).toContainText(String(posts[0].reference));

    expect(posts).toHaveLength(2);
    expect(posts[0]).toEqual(posts[1]);
    expect(posts[0]).toMatchObject({ programme: "slc-license", source: "/training", consent: true, name: "Casey Example" });
    expect(posts[0]).not.toHaveProperty("enquiry_kind");
  });
}

for (const programme of programmes) {
  test(`${programme.slug} submits its own training enquiry`, async ({ page, isMobile }) => {
    const width = isMobile ? 320 : 1440;
    await page.setViewportSize({ width, height: 900 });
    const path = `/training/${programme.slug}`;
    expect((await page.goto(path, { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
    await expectNoOverflow(page);
    const link = await enquiryLink(page, width);
    await expect(link).toHaveAttribute("href", programme.hash);
    await link.click();
    const target = page.locator(programme.hash);
    await expect(target).toBeVisible();

    const trigger = "button" in programme ? target.getByRole("button", { name: programme.button, exact: true }) : undefined;
    if (trigger) {
      await trigger.click();
      const dialog = page.getByRole("dialog", { name: trainingForm });
      await expect(dialog).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await trigger.click();
    }

    const form = page.getByRole("form", { name: trainingForm });
    await expect(form).toHaveAttribute("action", trainingEndpoint);
    await fillTraining(form);
    await page.route(`**${trainingEndpoint}`, async route => {
      const { reference } = route.request().postDataJSON();
      await route.fulfill({ json: { reference } });
    });
    const post = page.waitForRequest(request => new URL(request.url()).pathname === trainingEndpoint && request.method() === "POST");
    await form.getByRole("button", { name: /Submit Enquiry|Request .* Info/ }).click();
    expect((await post).postDataJSON()).toMatchObject({
      programme: programme.slug.split("/").at(-1),
      source: path,
    });
    await expect(page.getByRole("status").filter({ hasText: "Your training enquiry has been sent" })).toBeVisible();
  });
}

const charterHandoffs = [
  { path: "/", result: /^\/#enquire$/, form: "Charter enquiry" },
  { path: "/charter-yachts?destination=bahamas", result: /\/request-my-yacht-proposal\/?\?.*destination=bahamas.*#enquire$/, form: "Charter enquiry" },
  { path: "/managed-yachts", result: /\/request-my-yacht-proposal\/?\?.*#enquire$/, form: "Charter enquiry" },
  { path: "/destinations/bahamas?utm_campaign=winter", result: /\/request-my-yacht-proposal\/?\?.*utm_campaign=winter.*destination=bahamas.*#enquire$/, form: "Charter enquiry" },
  { path: "/managed-yachts/atlas", result: /\/managed-yachts\/atlas#enquire$/, form: "Charter proposal request" },
  { path: "/bvi-cabin-charter", result: /\/bvi-cabin-charter#enquire$/, form: "Cabin charter enquiry" },
  { path: "/ipanema-58-cabin-charter", result: /\/bvi-cabin-charter\?yacht=ipanema-58#enquire$/, form: "Cabin charter enquiry" },
  { path: "/lagoon-620-cabin-charter", result: /\/bvi-cabin-charter\?yacht=lagoon-620#enquire$/, form: "Cabin charter enquiry" },
  { path: "/sail-stay-bvi", result: /\/sail-stay-bvi#lets-start-planning$/, form: "Sail and Stay enquiry" },
] as const;

for (const handoff of charterHandoffs) {
  test(`${handoff.path} keeps the correct charter enquiry handoff`, async ({ page, isMobile }) => {
    const width = isMobile ? 390 : 1440;
    await page.setViewportSize({ width, height: 900 });
    expect((await page.goto(handoff.path, { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
    const link = await enquiryLink(page, width);
    await expect(link).toHaveAttribute("href", /#(?:enquire|lets-start-planning)$/);
    await link.click();
    await expect.poll(() => {
      const url = new URL(page.url());
      return url.pathname + url.search + url.hash;
    }).toMatch(handoff.result);
    await expect(page.getByRole("form", { name: handoff.form })).toHaveAttribute("action", "/api/yacht-enquiries");
  });
}

test("rejects unsupported training submissions before contacting the provider", async ({ request }) => {
  const base = {
    name: "Casey Example",
    email: "casey@example.test",
    reference: "bbb7ae2d-824f-4f04-8e24-fa9d0b54d62d",
    consent: true,
    source: "/training/nauticed/slc-license",
    programme: "slc-license",
  };

  for (const data of [{ ...base, programme: "cabin" }, { ...base, programme: "day-skipper" }, { ...base, consent: false }]) {
    expect((await request.post(trainingEndpoint, { data })).status()).toBe(400);
  }
  expect((await request.post(trainingEndpoint, { data: base, headers: { "sec-fetch-site": "cross-site" } })).status()).toBe(403);
  const honeypot = await request.post(trainingEndpoint, { data: { ...base, website: "automated entry" } });
  expect(await honeypot.json()).toEqual({ reference: base.reference });
});
