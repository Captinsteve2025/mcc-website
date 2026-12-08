import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";

checkMigrationPage({
  path: "/destinations",
  content: "[data-destinations-hub]",
  heading: "Caribbean Yacht Charter Destinations",
  title: "Caribbean Yacht Charter Destinations | My Caribbean Charters",
  description: "Compare yacht charter destinations in the British and US Virgin Islands, St Martin, the Grenadines, the Bahamas and Antigua.",
  canonical: "https://www.mycaribbeancharters.com/destinations",
  callsToAction: [
    { name: "Get help choosing a destination", href: "/request-my-yacht-proposal/?origin=%2Fdestinations%2F#enquire" },
  ],
  linkCheckTimeout: 60_000,
});

const guideRoutes = [
  ["british-virgin-islands", "/the-british-virgin-islands"],
  ["us-virgin-islands", "/us-virgin-islands"],
  ["st-martin", "/st-martin-aguilla-st-barths"],
  ["grenadines", "/st-vincent-the-grenadines"],
  ["bahamas", "/the-bahamas"],
  ["antigua", "/antigua"],
] as const;

test("the homepage and hub link directly to six working guides", async ({ page, request, isMobile }) => {
  test.skip(Boolean(isMobile), "Run HTTP checks once on desktop");
  test.setTimeout(60_000);
  await page.goto("/");
  const homepageDestinations = page.locator("#destinations");
  await expect(homepageDestinations).not.toContainText(/yachts available|\d+ yachts/i);
  const getGuideLinks = (element: Element) => Array.from(element.querySelectorAll('a:not([href="/destinations"])'), link => link.getAttribute("href"));
  const expected = guideRoutes.map(([, path]) => path);
  expect(await homepageDestinations.evaluate(getGuideLinks)).toEqual(expected);
  await homepageDestinations.getByRole("link", { name: "View all charter destinations" }).click();
  const hub = page.getByRole("region", { name: "Destination guides" }).locator("ul");
  expect(await hub.evaluate(getGuideLinks)).toEqual(expected);

  for (const [slug, path] of guideRoutes) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(200);
    const body = await response.text();
    expect(body).toContain(`/charter-yachts?destination=${slug}`);
    expect(body).toContain(`rel="canonical" href="https://www.mycaribbeancharters.com${path}`);
    const alias = await request.get(`/destinations/${slug}?utm_source=mcc&tag=one&tag=two`, { maxRedirects: 0 });
    expect(alias.status()).toBe(308);
    expect(alias.headers().location).toBe(`${path}?utm_source=mcc&tag=one&tag=two`);
  }
});

for (const width of [1440, 768, 390, 320]) {
  test(`captures the destination hub at ${width}px`, async ({ page, isMobile, browserName }, testInfo) => {
    test.skip(browserName !== "chromium" || Boolean(isMobile) !== (width <= 390), "Use the matching Chromium viewport");
    await page.setViewportSize({ width, height: width <= 390 ? 844 : 900 });
    await page.goto("/destinations");
    for (const image of await page.locator("[data-destinations-hub] img").all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate((element: HTMLImageElement) => element.decode());
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await testInfo.attach(`Destinations at ${width}px`, {
      body: await page.screenshot({ fullPage: true, animations: "disabled" }),
      contentType: "image/png",
    });
  });
}
