import { expect, test } from "@playwright/test";

for (const width of [1440, 768, 390, 320]) {
  test(`homepage shows three offers below Choose Your Style at ${width}px`, async ({ page, isMobile }) => {
    test.skip(Boolean(isMobile) !== (width <= 390), "Run at the matching desktop or mobile device profile");
    await page.setViewportSize({ width, height: width <= 390 ? 844 : 900 });
    await page.goto("/");

    const offers = page.getByRole("region", { name: "BVI & USVI Special Offers" });
    await expect(offers.getByRole("listitem").getByRole("heading")).toHaveText([
      "Fixture Crewed Power Cat", "Fixture Crewed Sailing Cat", "Fixture Crewed Catamaran",
    ]);
    await expect(offers.getByText("10% off", { exact: true })).toBeVisible();
    await expect(offers.getByText("Special Offer", { exact: true })).toHaveCount(2);
    const headings = await page.getByRole("heading", { level: 2 }).allTextContents();
    const index = headings.indexOf("BVI & USVI Special Offers");
    expect(headings.slice(index - 1, index + 2)).toEqual([
      "Choose Your Style", "BVI & USVI Special Offers", "Caribbean Experts. Crew Inspired. Client Focused.",
    ]);
    expect(await offers.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(width);

    const fullList = offers.getByRole("link", { name: "View all special offers" });
    await expect(fullList).toHaveAttribute("href", "/charters/crewed#crewed-special-offers");
    await fullList.click();
    await expect(page).toHaveURL(/\/charters\/crewed#crewed-special-offers$/);
    await expect(page.getByRole("region", { name: "BVI & USVI Special Offers" }).getByRole("listitem")).toHaveCount(6);
  });
}
