import { expect, test } from "@playwright/test";

const options = [
  ["Families", "Read the family charter guide", "/family-friendly-luxury-how-to-plan-the-perfect-yacht-vacation-with-kids"],
  ["First-time charterers", "See how booking works", "/booking-process"],
  ["Divers", "Explore BVI dive and snorkel spots", "/earth-month-voyages-in-virgin-islands"],
  ["Groups celebrating together", "Explore private crewed charters", "/charters/crewed"],
] as const;

for (const width of [1440, 768, 390, 320]) {
  test(`homepage charter choices lead to the AI Concierge at ${width}px`, async ({ page, request, baseURL, isMobile }, testInfo) => {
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
    for (const [, label, path] of options) {
      await expect(section.getByRole("link", { name: label })).toHaveAttribute("href", path);
      if (width === 1440) {
        const destination = await request.get(path, { maxRedirects: 0 });
        expect(destination.status(), path).toBe(200);
        await destination.dispose();
      }
    }

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await testInfo.attach(`homepage-charter-fit-${width}px`, { body: await section.screenshot(), contentType: "image/png" });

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
