import { expect, test } from "@playwright/test";

const fleetHref = "/charter-yachts?destination=st-martin";

test("St Martin features eligible CYA yachts and links to its catalogue filter", async ({ page }) => {
  await page.route("https://fixture-images.invalid/**", (route) => route.fulfill({
    contentType: "image/svg+xml",
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#061625"/></svg>',
  }));
  expect((await page.goto("/destinations/st-martin"))?.status()).toBe(200);

  const featured = page.getByRole("region", { name: "Featured Yachts in the Caribbean Leewards" });
  const cards = featured.getByRole("list", { name: "Featured Caribbean Leewards yacht listings" });
  await expect(cards.getByRole("heading", { level: 3 })).toHaveText([
    "Fixture Leeward One",
    "Fixture Leeward Two",
    "Fixture Leeward Three",
  ]);
  await expect(cards.getByRole("link", { name: /Fixture Leeward One/ })).toHaveAttribute(
    "href",
    "/charter-yachts/740000000000000000000001?destination=st-martin",
  );
  const photo = cards.getByRole("img", { name: "Fixture Leeward One yacht" });
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

  await expect(page.getByRole("link", { name: "View Charter Yachts", exact: true })).toHaveAttribute("href", fleetHref);
  await expect(featured.getByRole("link", { name: "View All St. Martin Yachts" })).toHaveAttribute("href", fleetHref);
  await expect(page.getByRole("link", { name: "Browse St. Martin Yachts" })).toHaveAttribute("href", fleetHref);
  await expect(page.getByText("24 Yachts Available")).toHaveCount(0);
});
