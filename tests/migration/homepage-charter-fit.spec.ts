import { expect, test } from "@playwright/test";

const options = [
  ["Families", "View family-friendly yachts", "families", "BVI Yachts for Families", "720000000000000000000001", "Children welcome"],
  ["First-time charterers", "View yachts for first-timers", "first-time", "BVI Yachts for First-Time Charterers", "720000000000000000000001", "All-inclusive option with a captain and chef"],
  ["Divers", "View yachts with scuba options", "divers", "BVI Yachts for Scuba Divers", "720000000000000000000002", "Onboard scuba diving listed"],
  ["Groups celebrating together", "View yachts for celebrations", "celebrations", "BVI Yachts for Groups Celebrating Together", "720000000000000000000003", "At least eight guests and four cabins"],
] as const;

for (const width of [1440, 768, 390, 320]) {
  test(`homepage charter choices link to yachts and the AI Concierge at ${width}px`, async ({ page, baseURL, isMobile }, testInfo) => {
    test.skip(Boolean(isMobile) !== (width <= 390), "Run at the matching viewport");
    await page.setViewportSize({ width, height: 900 });
    await page.route(url => url.origin !== baseURL, route => route.abort());
    const homepage = await page.goto("/");
    expect(homepage?.status()).toBe(200);

    const section = page.getByRole("region", { name: "Best for your group" });
    await expect(section).toBeVisible();
    const previousHeading = await section.evaluate(el => el.previousElementSibling?.querySelector("h1")?.textContent?.trim());
    expect(previousHeading).toBe("Your Caribbean Yacht Charter Starts Here");
    await expect(section.getByRole("heading", { level: 3 })).toHaveText(options.map(([name]) => name));
    for (const [name, label, fit] of options) {
      const card = section.getByRole("link", { name: label });
      await expect(card).toHaveAttribute("href", `/charter-yachts?fit=${fit}`);
      await expect(card.getByRole("heading", { name })).toBeVisible();
      const photo = card.getByRole("img");
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      await expect(photo).toHaveAttribute("loading", "lazy");
      const chosen = await photo.evaluate((img: HTMLImageElement) => new URL(img.currentSrc).pathname);
      expect(chosen).toMatch(new RegExp(`^/images/homepage/charter-fit/${fit}-(384|576|720|900)\\.avif$`));
      if (!isMobile) expect(chosen).toContain("-384.avif");
      await expect(photo).toHaveAttribute("srcset", /\.webp/);
    }

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await testInfo.attach(`homepage-charter-fit-${width}px`, {
      body: await section.screenshot({ style: "header { visibility: hidden; }" }),
      contentType: "image/png",
    });

    const trigger = section.getByRole("button", { name: "Find My Yacht with AI Concierge" });
    await trigger.focus();
    await trigger.press("Enter");
    const concierge = page.getByRole("dialog", { name: "MCC AI Charter Concierge" });
    await expect(concierge).toBeVisible();
    await expect(page).toHaveURL(baseURL + "/");
    await concierge.getByRole("button", { name: "Close concierge" }).click();
    await expect(concierge).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

test("charter-fit results link to verified yachts with the reason they match", async ({ page, request, baseURL, isMobile }) => {
  test.skip(isMobile, "The four result pages use the same server-rendered shortlist on mobile");
  test.setTimeout(75_000);
  for (const [, , fit, heading, id, reason] of options) {
    const response = await request.get(`/charter-yachts?fit=${fit}`, { maxRedirects: 0 });
    expect(response.status(), fit).toBe(200);
    const html = await response.text();
    expect(html).toContain(heading);
    expect(html).toContain(`/charter-yachts/${id}`);
    expect(html).toContain(reason);
    expect(html).toContain('name="robots" content="noindex, follow"');
    expect(html).not.toContain('/charter-yachts/720000000000000000000004'); // captain-only
    expect(html).not.toContain('/charter-yachts/720000000000000000000005'); // Antigua
    if (fit === "families") {
      const unconfirmed = '/charter-yachts/720000000000000000000002';
      const lowerRate = '/charter-yachts/720000000000000000000009';
      expect(html).toContain(unconfirmed);
      expect(html).toContain(lowerRate);
      expect(html).toContain('Confirm children’s age suitability with the crew.');
      expect(html.indexOf(`/charter-yachts/${id}`)).toBeLessThan(html.indexOf(lowerRate));
      expect(html.indexOf(lowerRate)).toBeLessThan(html.indexOf(unconfirmed));
      expect(html).not.toContain('/charter-yachts/720000000000000000000003'); // children excluded
    }
    if (fit === "divers") expect(html).toContain("Rendezvous scuba diving listed");
    await response.dispose();
  }

  await page.route(url => url.origin !== baseURL, route => route.abort());
  await page.goto("/");
  await page.getByRole("link", { name: "View yachts with scuba options" }).getByRole("img").click();
  await expect(page.getByRole("heading", { name: "BVI Yachts for Scuba Divers" })).toBeVisible();
  await page.getByRole("link", { name: "View Fixture Crewed Sailing Cat", exact: true }).click();
  await expect(page).toHaveURL(/\/charter-yachts\/720000000000000000000002$/);
  await expect(page.getByRole("heading", { name: "Fixture Crewed Sailing Cat", level: 1 })).toBeVisible();
});
