import { expect, test } from "@playwright/test";
import { legacyRedirects } from "../../legacy-redirects";

test("legacy aliases redirect directly and preserve attribution with or without a trailing slash", async ({ request, isMobile }) => {
  test.skip(Boolean(isMobile), "Check HTTP redirect rules once");
  const query = "?utm_source=migration&utm_content=first&utm_content=second&gclid=fixture&fbclid=fixture";
  for (const { source, destination } of legacyRedirects) {
    for (const path of [source, `${source}/`]) {
      const response = await request.get(path + query, { maxRedirects: 0 });
      expect(response.status(), path).toBe(308);
      const target = new URL(response.headers().location, response.url());
      expect(target.origin).toBe(new URL(response.url()).origin);
      const expectedDestination = new URL(destination, response.url());
      expect(target.pathname).toBe(expectedDestination.pathname);
      expect(target.hash).toBe(expectedDestination.hash);
      expect(target.search).toBe(query);
    }
  }
});

test("the legacy special-offers link lands on the offer heading", async ({ page }) => {
  await page.goto("/yacht-charter-special-offers/?utm_source=migration");
  await expect(page).toHaveURL(/\/charters\/crewed\?utm_source=migration#crewed-special-offers$/);
  const section = page.getByRole("region", { name: "Caribbean Special Offers" });
  await expect(section.getByRole("list", { name: "Crewed yacht special offers" })).toBeVisible();
  await expect(section.getByRole("heading", { name: "Caribbean Special Offers" })).toBeInViewport();
});

test("legacy Sail & Stay links redirect to the clean listing and preserve attribution", async ({ request, isMobile }) => {
  test.skip(Boolean(isMobile), "Check HTTP redirect rules once");
  for (const stay of ["songbird", "nanny-cay-condo", "frenchmans-paradise", "island-spice"]) {
    const response = await request.get(`/?mc_sail_stay=${stay}&utm_source=migration`, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    const target = new URL(response.headers().location, response.url());
    expect(target.pathname).toBe(`/sail-stay-bvi/${stay}`);
    expect(target.search).toBe("?utm_source=migration");
    const listing = await request.get(target.href, { maxRedirects: 0 });
    expect(listing.status()).toBe(200);
    expect(await listing.text()).toContain(`rel="canonical" href="https://www.mycaribbeancharters.com${target.pathname}"`);
  }

  for (const [selector, path] of [
    ["mc_sail_stay=aquatic-odyssey", "/charter-yachts/69f83c328ae166becdd09e57"],
    ["mc_sail_stay=mahana", "/charter-yachts/69f83c318ae166becdd09e56"],
    ["mc_sail_stay=penny-jo", "/charter-yachts/69f394ac3c03330912dce96e"],
    ["mc_sail_stay_cat=bvi-yachts", "/managed-yachts"],
  ]) {
    const response = await request.get(`/?${selector}&utm_source=seo&gclid=fixture&fbclid=fixture`, { maxRedirects: 0 });
    expect(response.status(), selector).toBe(308);
    const location = new URL(response.headers().location, response.url());
    expect(location.pathname).toBe(path);
    expect(location.search).toBe("?utm_source=seo&gclid=fixture&fbclid=fixture");
  }

  const unrelated = await request.get("/?mc_sail_stay=other", { maxRedirects: 0 });
  expect(unrelated.status()).toBe(200);
});

test("unresolved legacy pages still return 404", async ({ request, isMobile }) => {
  test.skip(Boolean(isMobile), "Check HTTP redirect rules once");
  for (const path of [
    "/product/xxx", "/product/elyse", "/product/allegra", "/product/largo-winch",
    "/product/lumir-2", "/product/teleost", "/all-inclusive-preference-sheet",
  ]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});
