import { expect, test } from "@playwright/test";

const groups = [
  [
    "/the-british-virgin-islands",
    "/the-best-caribbean-yacht-charter-itineraries-for-families",
    "/bvi-yacht-charter-cost",
    "/best-time-bvi-yacht-charter",
  ],
  ["/st-martin-aguilla-st-barths", "/a-7-night-journey", "/charters/bareboat"],
];

for (const group of groups) {
  for (const path of group) {
    test(`${path} links to the other published pages in its group`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      expect(response?.url()).toMatch(new RegExp(`${path}$`));
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://www.mycaribbeancharters.com${path}`);

      const related = page.getByRole("navigation", { name: "Related charter planning" });
      expect(await response?.text()).toContain('aria-label="Related charter planning"');
      for (const target of group.filter((target) => target !== path)) {
        await expect(related.locator(`a[href="${target}"]`)).toBeVisible();
      }
      await expect(related.locator(`a[href="${path}"]`)).toHaveCount(0);
      await expect(related.locator('a[href="/charter-offers"], a[href="/st-martin-bareboat-charters"]')).toHaveCount(0);
    });
  }
}

test("related links fit and can be opened with a keyboard", async ({ page, isMobile }) => {
  for (const width of isMobile ? [390, 320] : [1440, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/st-martin-aguilla-st-barths");
    const related = page.getByRole("navigation", { name: "Related charter planning" });
    const route = related.getByRole("link", { name: "7-night St. Martin and St. Barths itinerary" });
    await route.focus();
    expect(await route.evaluate((element) => element.matches(":focus-visible"))).toBe(true);
    const bounds = await route.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    await route.press("Enter");
    await expect(page).toHaveURL(/\/a-7-night-journey$/);
  }
});
