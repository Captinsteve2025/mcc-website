import { expect, test } from "@playwright/test";
import { browserOrigins } from "../fixtures/browser-origins";

test.use({ baseURL: browserOrigins.fleet });

const yachts = [
  { name: "AQUANIMITY", id: "6a02975bce6b8709506dffee", href: "/managed-yachts/aquanimity" },
  { name: "ATLAS", id: "6ad1205f98bf0985e90c6763", href: "/managed-yachts/atlas" },
  { name: "ATHENA", id: "6a873c1014a03f6e63589afd", href: "/charter-yachts/6a873c1014a03f6e63589afd" },
  { name: "ESCAPADE", id: "6af35196bf0715879cfe009e", href: "/charter-yachts/6af35196bf0715879cfe009e" },
  { name: "AD ASTRA", id: "6a082e23ce6b8709506e0234", href: "/charter-yachts/6a082e23ce6b8709506e0234" },
  { name: "AQUATIC ODYSSEY", id: "69f83c328ae166becdd09e57", href: "/charter-yachts/69f83c328ae166becdd09e57" },
  { name: "SEA MONKEYS", id: "6a947ca05e5fe48061ee4ea5", href: "/charter-yachts/6a947ca05e5fe48061ee4ea5" },
  { name: "LYRA", id: "6adbaed870f70e55ebea68cc", href: "/charter-yachts/6adbaed870f70e55ebea68cc" },
  { name: "MAIA", id: "6adbb8a5d6082c218ce06a71", href: "/charter-yachts/6adbb8a5d6082c218ce06a71" },
  { name: "CYRUS", id: "6adbba11d6082c218ce06a77", href: "/charter-yachts/6adbba11d6082c218ce06a77" },
  { name: "BIA", id: "6adbb8d57ba3c3e2b41959c5", href: "/charter-yachts/6adbb8d57ba3c3e2b41959c5" },
  { name: "FOXY LADY", id: "6afc825285fdcc1d477acaa9", href: "/charter-yachts/6afc825285fdcc1d477acaa9" },
];

for (const width of [1440, 768, 390, 320]) {
  test(`shows the verified full-management fleet at ${width}px`, async ({ page, request, isMobile }, testInfo) => {
    test.skip(Boolean(isMobile) !== (width <= 390), "Run at the matching desktop or mobile device profile");
    // The desktop check opens every detail route under the shared CYA request limit.
    test.slow(width === 1440);
    await page.setViewportSize({ width, height: 900 });
    await page.route("https://fixture-images.invalid/**", route => route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#061625"/></svg>',
    }));

    expect((await page.goto("/managed-yachts"))?.status()).toBe(200);
    await expect(page).toHaveTitle("Managed Yachts | My Caribbean Charters");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Managed Yachts");
    const fleet = page.getByRole("list", { name: "MCC full-management fleet" });
    await expect(fleet.getByRole("heading", { level: 2 })).toHaveText(yachts.map(yacht => yacht.name));

    for (const { name, id, href } of yachts) {
      const card = fleet.getByRole("listitem").filter({ has: page.getByRole("heading", { name, exact: true }) });
      await expect(card.getByRole("link")).toHaveAttribute("href", href);
      const photo = card.getByRole("img", { name: `${name} yacht` });
      await expect(photo).toHaveAttribute("src", `https://fixture-images.invalid/${id}.png`);
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
      if (width === 1440) {
        const details = await request.get(href, { timeout: 65_000 });
        expect(details.status(), href).toBe(200);
        await details.dispose();
      }
    }

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await testInfo.attach(`managed-yachts-${width}px`, {
      body: await page.screenshot({ scale: "css" }),
      contentType: "image/png",
    });
  });
}

test("opens a managed yacht from the homepage navigation", async ({ page, isMobile }) => {
  test.skip(Boolean(isMobile), "Use the desktop navigation");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Managed Yachts", exact: true }).click();

  const fleet = page.getByRole("list", { name: "MCC full-management fleet" });
  const athenaCard = fleet.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "ATHENA", exact: true }) });
  await athenaCard.getByRole("link").click();
  await expect(page).toHaveURL(/\/charter-yachts\/6a873c1014a03f6e63589afd$/);
  await expect(page.getByRole("heading", { level: 1, name: "ATHENA", exact: true })).toBeVisible();
});

test("homepage managed cards open dedicated and catalogue yacht pages", async ({ page }) => {
  await page.goto("/");
  const fleet = page.getByRole("list", { name: "Featured yachts" });
  const aquanimity = fleet.getByRole("link").filter({ has: page.getByRole("heading", { name: "AQUANIMITY", exact: true }) });
  await expect(aquanimity).toHaveAttribute("href", "/managed-yachts/aquanimity");
  await aquanimity.click();
  await expect(page).toHaveURL(/\/managed-yachts\/aquanimity$/);

  await page.goto("/");
  const athena = fleet.getByRole("link").filter({ has: page.getByRole("heading", { name: "ATHENA", exact: true }) });
  await athena.click();
  await expect(page).toHaveURL(/\/charter-yachts\/6a873c1014a03f6e63589afd$/);
  await expect(page.getByRole("heading", { level: 1, name: "ATHENA", exact: true })).toBeVisible();
});
