import { expect, test } from "@playwright/test";

const path = "/managed-yachts/aquanimity";
const heroAlt = "Aquanimity yacht charter in the British Virgin Islands";
const mainPhoto = "https://fixture-images.invalid/6a02975bce6b8709506dffee.png";

for (const width of [1440, 768, 390, 320]) {
  test(`shows CYA photos on the Aquanimity page at ${width}px`, async ({ page, isMobile }, testInfo) => {
    test.skip(Boolean(isMobile) !== (width <= 390), "Run at the matching desktop or mobile device profile");
    await page.setViewportSize({ width, height: 900 });
    await page.route("https://fixture-images.invalid/**", (route) => route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#EE9739"/></svg>',
    }));

    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Aquanimity");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://www.mycaribbeancharters.com${path}`);
    const hero = page.getByRole("img", { name: heroAlt });
    await expect(hero).toHaveAttribute("src", mainPhoto);
    await expect.poll(() => hero.evaluate((photo: HTMLImageElement) => photo.naturalWidth)).toBe(800);
    await testInfo.attach(`aquanimity-hero-${width}px`, { body: await page.screenshot({ scale: "css" }), contentType: "image/png" });
    await expect(page.getByRole("link", { name: "Check Aquanimity availability" }).first()).toHaveAttribute("href", "#enquire");
    await expect(page.locator("#enquire")).toHaveCount(1);

    const gallery = page.getByRole("region", { name: "Aquanimity Photo Gallery" });
    await gallery.getByRole("button", { name: "View All 6 Photos" }).click();
    const viewer = page.getByRole("dialog", { name: "Aquanimity photo gallery" });
    await expect(viewer.getByRole("img")).toHaveAttribute("src", mainPhoto);
    await page.keyboard.press("ArrowLeft");
    const cabin = viewer.getByRole("img", { name: "Cabin" });
    await expect(cabin).toHaveAttribute("src", "https://fixture-images.invalid/cabin.png");
    await expect.poll(() => cabin.evaluate((photo: HTMLImageElement) => photo.naturalWidth)).toBe(800);
    await page.keyboard.press("Escape");
    await expect(viewer).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await testInfo.attach(`aquanimity-gallery-${width}px`, { body: await page.screenshot({ scale: "css" }), contentType: "image/png" });
  });
}

test("uses the existing Aquanimity hero if the CYA photo fails", async ({ page }) => {
  await page.route(mainPhoto, (route) => route.abort());
  await page.goto(path);
  const hero = page.getByRole("img", { name: heroAlt });
  await expect(hero).toHaveAttribute("src", /Aquanimity-Dufour-48-Yacht-Charter-BVI\.jpg/);
  await expect.poll(() => hero.evaluate((photo: HTMLImageElement) => photo.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByRole("region", { name: "Aquanimity Photo Gallery" })).toBeVisible();
});
