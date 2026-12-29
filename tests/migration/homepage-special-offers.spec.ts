import { expect, test } from "@playwright/test";
import { browserOrigins } from "../fixtures/browser-origins";

// Keep the full list of offers out of the burst of homepage fleet reads.
// This server uses the same catalogue and limits, with its own request queue.
test.use({ baseURL: browserOrigins.navigation });

for (const width of [1440, 768, 390, 320]) {
  test(`homepage shows three offers below Choose Your Style at ${width}px`, async ({ page, isMobile }) => {
    test.skip(Boolean(isMobile) !== (width <= 390), "Run at the matching desktop or mobile device profile");
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height: width <= 390 ? 844 : 900 });
    await page.route(url => url.hostname === "fixture-images.invalid", route => route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"></svg>',
    }));
    await page.goto("/");

    const offers = page.getByRole("region", { name: "Caribbean Special Offers" });
    await expect(offers.getByRole("listitem").getByRole("heading")).toHaveText([
      "Fixture Crewed Power Cat", "Fixture Crewed Sailing Cat", "Fixture Crewed Catamaran",
    ]);
    const headings = await page.getByRole("heading", { level: 2 }).allTextContents();
    const index = headings.indexOf("Caribbean Special Offers");
    expect(headings.slice(index - 1, index + 2)).toEqual([
      "Choose Your Style", "Caribbean Special Offers", "Caribbean Experts. Crew Inspired. Client Focused.",
    ]);
    expect(await offers.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(width);

    const cards = offers.getByRole("listitem");
    for (const card of await cards.all()) {
      const photo = card.locator("img");
      await expect(photo).toHaveAttribute("width", "400");
      await expect(photo).toHaveAttribute("height", "300");
      await expect(photo).toHaveAttribute("loading", "lazy");
      await photo.scrollIntoViewIfNeeded();
      // WebKit can abort decode() while the lazy image is still selecting its source.
      await expect.poll(() => photo.evaluate((img: HTMLImageElement) =>
        img.complete && img.naturalWidth > 0 && img.naturalHeight > 0
      ), { message: "Special offer photo should finish loading before decoding" }).toBe(true);
      const ratio = await photo.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        return img.clientWidth / img.clientHeight;
      });
      expect(ratio).toBeCloseTo(4 / 3, 1);
      const title = card.getByRole("heading").getByRole("link");
      const name = (await title.innerText()).trim();
      const href = await title.getAttribute("href");
      expect(href).toMatch(/^\/charter-yachts\//);
      await expect(card.getByRole("link", { name: `View ${name}`, exact: true })).toHaveAttribute("href", href!);
    }
    const firstCard = cards.first();
    const firstTitle = firstCard.getByRole("heading").getByRole("link");
    const firstHref = (await firstTitle.getAttribute("href"))!;
    const photoLink = firstCard.getByRole("link", { name: "View Fixture Crewed Power Cat", exact: true });
    await photoLink.scrollIntoViewIfNeeded();
    if (isMobile) await photoLink.tap();
    else await photoLink.click();
    // The destination resolves the listing before sending the yacht page.
    await expect(page).toHaveURL(new URL(firstHref, page.url()).href, { timeout: 15_000 });
    await page.goto("/");

    const fullList = offers.getByRole("link", { name: "View all special offers" });
    await expect(fullList).toHaveAttribute("href", "/charters/crewed#crewed-special-offers");
    await fullList.click();
    await expect(page).toHaveURL(/\/charters\/crewed#crewed-special-offers$/);
    await expect(page.getByRole("region", { name: "Caribbean Special Offers" }).getByRole("listitem")).toHaveCount(14);
  });
}
