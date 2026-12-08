import { expect, test } from "@playwright/test";
import { legacyRedirects } from "../../legacy-redirects";

test("verified legacy URLs redirect permanently to their precise destinations", async ({ request, isMobile }) => {
  test.skip(Boolean(isMobile), "Check HTTP redirect rules once");
  for (const rule of legacyRedirects) {
    const query = "has" in rule && rule.has ? "?mc_sail_stay=songbird" : "?utm_source=migration";
    const response = await request.get(rule.source + query, { maxRedirects: 0 });
    expect(response.status(), rule.source).toBe(308);
    const target = new URL(response.headers().location, response.url());
    expect(target.pathname).toBe(rule.destination);
    expect(target.search).toBe(query);

    if (rule.source !== "/") {
      const legacy = await request.get(rule.source + "/" + query, { maxRedirects: 0 });
      expect(legacy.status(), rule.source + "/").toBe(308);
      const first = new URL(legacy.headers().location, legacy.url());
      // Next's existing trailing-slash normalization can run before the mapping.
      if (first.pathname === rule.source) {
        expect(first.search).toBe(query);
        expect(first.origin).toBe(target.origin);
      } else {
        expect(first.href).toBe(target.href);
      }
    }
  }

  const namesake = await request.get("/product/allegra", { maxRedirects: 0 });
  expect(namesake.status()).toBe(404);
  const unrelated = await request.get("/?mc_sail_stay=other", { maxRedirects: 0 });
  expect(unrelated.status()).toBe(200);
});
