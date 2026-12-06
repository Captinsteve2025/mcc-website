import { expect, test } from "@playwright/test";

const bviCatalogue = "/charter-yachts?destination=british-virgin-islands";
const destinationPage = "/destinations/british-virgin-islands";
const yachtDetail = "/charter-yachts/aaaaaaaaaaaaaaaaaaaaaaaa?destination=british-virgin-islands";

for (const width of [1440, 768, 390, 320]) {
  test(`BVI destination uses the live catalogue at ${width}px`, async ({ page, isMobile }, testInfo) => {
    test.skip(Boolean(isMobile) !== (width <= 390), "Run at the matching desktop or mobile device profile");
    await page.setViewportSize({ width, height: 900 });
    await page.route("https://fixture-images.invalid/**", (route) => route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#061625"/></svg>',
    }));

    expect((await page.goto(destinationPage, { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("British Virgin Islands");
    const featured = page.getByRole("region", { name: "Featured BVI Charter Yachts" });
    const fleet = featured.getByRole("list", { name: "Featured BVI yacht listings" });
    await expect(fleet.getByRole("heading", { level: 3 })).toHaveText(["Fixture Catamaran"]);
    await expect(featured.getByText(/Wrong Region|Serenity|Azure Dream|Island Time/)).toHaveCount(0);
    await expect(page.getByText("48 Yachts Available")).toHaveCount(0);
    await expect(fleet.getByRole("link", { name: /Fixture Catamaran/ })).toHaveAttribute("href", yachtDetail);
    await expect(fleet.getByText("10 guests")).toBeVisible();
    await expect(fleet.getByText("4 cabins")).toBeVisible();
    const photo = fleet.getByRole("img", { name: "Fixture Catamaran yacht" });
    await expect(photo).toHaveAttribute("src", "https://fixture-images.invalid/yacht.png");
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

    const catamarans = featured.getByRole("region", { name: "Featured BVI Charter Catamarans" });
    const featuredCats = catamarans.getByRole("list", { name: "Featured BVI catamaran listings" });
    await expect(featuredCats.getByRole("heading", { level: 4 })).toHaveText(["Power Cat", "Second Match", "Third Match"]);
    await expect(featuredCats.getByRole("link", { name: /Power Cat/ })).toHaveAttribute("href", "/charter-yachts/333333333333333333333333?destination=british-virgin-islands");
    const catPhoto = featuredCats.getByRole("img", { name: "Power Cat yacht" });
    await catPhoto.scrollIntoViewIfNeeded();
    await expect.poll(() => catPhoto.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    const all = featured.getByRole("link", { name: "View All BVI Yachts" });
    await expect(all).toHaveAttribute("href", bviCatalogue);
    await expect(page.getByRole("link", { name: "View BVI Charter Yachts" })).toHaveAttribute("href", bviCatalogue);
    await expect(page.getByRole("link", { name: "Browse BVI Yachts" })).toHaveAttribute("href", bviCatalogue);
    await testInfo.attach(`featured-bvi-yachts-${width}px`, { body: await featured.screenshot(), contentType: "image/png" });

    await all.click();
    await expect(page).toHaveURL(bviCatalogue);
    await expect(page.getByRole("combobox", { name: "Destination" })).toHaveValue("british-virgin-islands");
  });
}
