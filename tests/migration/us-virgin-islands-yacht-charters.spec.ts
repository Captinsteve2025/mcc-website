import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";

const landing = "/us-virgin-islands";
const fleet = "/charter-yachts?destination=us-virgin-islands";
const proposal = "/request-my-yacht-proposal?destination=us-virgin-islands";
const canonical = "https://www.mycaribbeancharters.com/us-virgin-islands/";

checkMigrationPage({
  path: landing,
  content: "#usvi-content",
  heading: "US Virgin Islands Yacht Charter",
  title: "USVI Yacht Charter | St Thomas & St John Private Yachts",
  description: "Plan a private US Virgin Islands yacht charter from St. Thomas, explore St. John and St. Croix, and compare crewed yachts, boarding options and itineraries.",
  canonical,
  callsToAction: [
    { name: "Browse USVI yachts", href: fleet },
    { name: "Request a USVI proposal", href: proposal },
    { name: "View the live USVI fleet", href: fleet },
    { name: "Get a tailored proposal", href: proposal },
  ],
});

for (const width of [1440, 768, 390, 320]) {
  test(`opens the catalogue and proposal at ${width}px`, async ({ page, isMobile, browserName }, testInfo) => {
    test.skip(Boolean(isMobile) !== (width <= 390), "Run at the matching desktop or mobile device profile");
    await page.setViewportSize({ width, height: width <= 390 ? 844 : 900 });
    await page.goto(landing);

    const browse = page.getByRole("link", { name: "Browse USVI yachts" });
    if (browserName === "chromium") {
      await page.locator("#usvi-content img").evaluate((image: HTMLImageElement) => image.decode());
      await testInfo.attach(`USVI landing at ${width}px`, {
        body: await page.screenshot({ fullPage: true, animations: "disabled" }),
        contentType: "image/png",
      });
    }
    await browse.focus();
    await expect(browse).toBeFocused();
    await browse.press("Enter");
    await expect(page).toHaveURL(/\/charter-yachts\?destination=us-virgin-islands$/);
    await expect(page.getByRole("combobox", { name: "Destination" })).toHaveValue("us-virgin-islands");

    await page.goto(landing);
    await page.getByRole("link", { name: "Request a USVI proposal" }).click();
    await expect(page).toHaveURL(/\/request-my-yacht-proposal\?destination=us-virgin-islands$/);
    await expect(page.getByRole("combobox", { name: "Cruising area" })).toHaveValue("us-virgin-islands");
  });
}

test("preserves the public canonical and redirects the old route in one hop", async ({ page, request, isMobile }) => {
  test.skip(Boolean(isMobile), "Run the HTTP and social metadata checks once on desktop");

  const alias = "/destinations/us-virgin-islands?utm_source=guide&utm_campaign=winter&utm_campaign=spring";
  const redirect = await request.get(alias, { maxRedirects: 0 });
  expect(redirect.status()).toBe(308);
  expect(redirect.headers().location).toBe(`${landing}?utm_source=guide&utm_campaign=winter&utm_campaign=spring`);

  const response = await page.goto(alias);
  expect(response?.status()).toBe(200);
  expect(new URL(page.url()).pathname).toBe(landing);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://www.mycaribbeancharters.com/images/charter-blog/6873db313a713b6b1ebc.webp",
  );
});
