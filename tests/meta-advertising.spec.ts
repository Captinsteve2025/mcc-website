import { expect, test } from "@playwright/test";

const athena = "/charter-yachts/6a873c1014a03f6e63589afd";
const paidAthena = `${athena}?utm_source=facebook&utm_medium=paid`;
const pixelFrame = 'iframe[src="/api/meta-pixel"]';

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/(connect\.facebook\.net|www\.facebook\.com)\//, route => route.abort());
});

test("organic visits offer preferences without prompting", async ({ page }) => {
  const panel = page.getByRole("region", { name: "Optional Meta advertising" });
  const preferences = page.getByRole("button", { name: "Advertising preferences" });

  for (const query of ["", "?fbclid=organic-click-id-12345", "?utm_source=instagram&utm_medium=social", "?utm_source=google&utm_medium=cpc"]) {
    await page.goto(`/about-us${query}`);
    await expect(preferences).toBeVisible();
    await expect(panel).toHaveCount(0);
    await expect(page.locator(pixelFrame)).toHaveCount(0);
  }

  await preferences.click();
  await expect(panel).toBeVisible();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(preferences).toBeFocused();
  await expect(panel).toHaveCount(0);
});

test("the paid Athena prompt stays in the page flow and respects consent", async ({ page }) => {
  const panel = page.getByRole("region", { name: "Optional Meta advertising" });
  await page.goto(paidAthena);
  await expect(panel).toBeVisible();
  await expect(panel).toHaveCSS("position", "static");
  await expect(page.locator(pixelFrame)).toHaveCount(0);
  await page.getByRole("button", { name: "Decline", exact: true }).click();
  await expect(panel).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole("button", { name: "Advertising preferences" })).toBeVisible();
  await expect(panel).toHaveCount(0);
  await expect(page.locator(pixelFrame)).toHaveCount(0);

  await page.getByRole("button", { name: "Advertising preferences" }).click();
  await page.getByRole("button", { name: "Allow Meta advertising" }).click();
  await expect(page.locator(pixelFrame)).toHaveCount(1);
  await expect(panel).toHaveCount(0);
});

test("the Athena prompt fits small viewports and can be accepted on arrival", async ({ page }) => {
  await page.goto(paidAthena);
  const panel = page.getByRole("region", { name: "Optional Meta advertising" });
  await expect(panel).toBeVisible();

  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 720 });
    const bounds = await panel.boundingBox();
    const main = await page.locator("#main-content").boundingBox();
    expect(bounds).not.toBeNull();
    expect(main).not.toBeNull();
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    expect(bounds!.height).toBeLessThanOrEqual(120);
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(main!.y);
  }

  await page.getByRole("button", { name: "Allow Meta advertising" }).click();
  await expect(page.locator(pixelFrame)).toHaveCount(1);
  await expect(panel).toHaveCount(0);
});
