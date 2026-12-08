import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";

const landing = "/destinations/british-virgin-islands";
const fleet = "/charter-yachts?destination=british-virgin-islands";
const proposal = "/request-my-yacht-proposal?destination=british-virgin-islands#enquire";
const canonical = "https://www.mycaribbeancharters.com/the-british-virgin-islands/";

test.beforeEach(async ({ page }) => {
  await page.route("https://fixture-images.invalid/**", (route) => route.fulfill({
    contentType: "image/svg+xml",
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#061625"/></svg>',
  }));
});

checkMigrationPage({
  path: landing,
  content: "#bvi-content",
  heading: "British Virgin Islands",
  title: "BVI Yacht Charter | British Virgin Islands Luxury Yachts",
  description: "Plan a British Virgin Islands yacht charter from Tortola. Explore Virgin Gorda, Norman Island and Jost Van Dyke, browse BVI yachts and request a tailored proposal.",
  canonical,
  // The linked fleet and yacht details share the fixture server's CYA request budget.
  linkCheckTimeout: 120_000,
  callsToAction: [
    { name: "View BVI Charter Yachts", href: fleet },
    { name: "Request a BVI proposal", href: proposal },
    { name: "View All BVI Yachts", href: fleet },
    { name: "Explore BVI cabin charters", href: "/bvi-cabin-charter" },
    { name: "Get a tailored BVI proposal", href: proposal },
    { name: "Browse BVI Yachts", href: fleet },
  ],
});

for (const width of [1440, 768, 390, 320]) {
  test(`opens the BVI catalogue and prefilled proposal at ${width}px`, async ({ page, isMobile, browserName }, testInfo) => {
    test.skip(Boolean(isMobile) !== (width <= 390), "Run at the matching desktop or mobile device profile");
    await page.setViewportSize({ width, height: width <= 390 ? 844 : 900 });
    await page.goto(landing);

    const content = page.locator("#bvi-content");
    const browse = content.getByRole("link", { name: "View BVI Charter Yachts" });
    await expect(content.locator('a[href^="/search"], a[href^="/yacht/"]')).toHaveCount(0);
    if (browserName === "chromium") {
      for (const image of await content.locator("img").all()) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((element: HTMLImageElement) => element.decode());
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await testInfo.attach(`BVI destination at ${width}px`, {
        body: await page.screenshot({ fullPage: true, animations: "disabled" }),
        contentType: "image/png",
      });
    }
    await browse.focus();
    await expect(browse).toBeFocused();
    await browse.press("Enter");
    await expect(page).toHaveURL(/\/charter-yachts\?destination=british-virgin-islands$/);
    await expect(page.getByRole("combobox", { name: "Destination" })).toHaveValue("british-virgin-islands");

    await page.goto(landing);
    await content.getByRole("link", { name: "Request a BVI proposal" }).click();
    await expect(page).toHaveURL(/\/request-my-yacht-proposal\?destination=british-virgin-islands#enquire$/);
    await expect(page.getByRole("region", { name: "Request form" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Cruising area" })).toHaveValue("british-virgin-islands");
  });
}
