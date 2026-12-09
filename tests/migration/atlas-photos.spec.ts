import { expect, test } from "@playwright/test";

const atlasId = "6ad1205f98bf0985e90c6763";
const mainPhoto = `https://fixture-images.invalid/${atlasId}.png`;

for (const width of [1440, 768, 390, 320]) {
  test(`shows CYA photos on the ATLAS page at ${width}px`, async ({ page, isMobile }, testInfo) => {
    test.skip(Boolean(isMobile) !== (width <= 390), "Run at the matching desktop or mobile device profile");
    await page.setViewportSize({ width, height: 900 });
    await page.route("https://fixture-images.invalid/**", (route) => route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#EE9739"/></svg>',
    }));

    expect((await page.goto("/managed-yachts/atlas"))?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("ATLAS");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.mycaribbeancharters.com/managed-yachts/atlas");
    const hero = page.getByRole("img", { name: "ATLAS, Aquila 54 luxury power catamaran" });
    await expect(hero).toHaveAttribute("src", mainPhoto);
    await expect.poll(() => hero.evaluate((photo: HTMLImageElement) => photo.naturalWidth)).toBe(800);
    await testInfo.attach(`atlas-hero-${width}px`, { body: await page.screenshot({ scale: "css" }), contentType: "image/png" });
    await expect(page.getByRole("link", { name: "Check ATLAS availability" }).first()).toHaveAttribute("href", "#enquire");
    await expect(page.locator("#enquire")).toHaveCount(1);

    const gallery = page.getByRole("region", { name: "ATLAS Photo Gallery" });
    await gallery.getByRole("button", { name: "View All 6 Photos" }).click();
    const viewer = page.getByRole("dialog", { name: "ATLAS photo gallery" });
    await expect(viewer.getByRole("img")).toHaveAttribute("src", mainPhoto);
    await page.keyboard.press("ArrowLeft");
    const cabin = viewer.getByRole("img", { name: "Cabin" });
    await expect(cabin).toHaveAttribute("src", "https://fixture-images.invalid/cabin.png");
    await expect.poll(() => cabin.evaluate((photo: HTMLImageElement) => photo.naturalWidth)).toBe(800);
    await page.keyboard.press("Escape");
    await expect(viewer).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await testInfo.attach(`atlas-gallery-${width}px`, { body: await page.screenshot({ scale: "css" }), contentType: "image/png" });
  });
}
