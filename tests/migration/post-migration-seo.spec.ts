import { expect, test } from "@playwright/test";
import { browserOrigins } from "../fixtures/browser-origins";

test.use({ baseURL: browserOrigins.crawl });

const origin = "https://www.mycaribbeancharters.com";
const yachtPath = "/charter-yachts/aaaaaaaaaaaaaaaaaaaaaaaa";
const marketing = "?utm_source=seo&gclid=fixture&fbclid=fixture";

function headOf(html: string) {
  return /<head[^>]*>([\s\S]*?)<\/head>/i.exec(html)?.[1] ?? "";
}

test("yacht sitemap publishes unique active catalogue IDs and robots names both sitemaps", async ({ request, isMobile }) => {
  test.skip(Boolean(isMobile), "Check sitemap responses once");
  const robots = await request.get("/robots.txt");
  const directives = await robots.text();
  expect(directives).toContain(`Sitemap: ${origin}/sitemap.xml`);
  expect(directives).toContain(`Sitemap: ${origin}/sitemap-yachts.xml`);
  expect(directives).not.toMatch(/Disallow:\s*\/$/m);
  const sitemap = await request.get("/sitemap-yachts.xml", { maxRedirects: 0 });
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()["content-type"]).toMatch(/^application\/xml/);
  const xml = await sitemap.text();
  expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
  expect(xml.trim().endsWith("</urlset>")).toBe(true);
  const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => url);
  expect(urls).toContain(origin + yachtPath);
  expect(urls).not.toContain(origin + "/charter-yachts/69f33f1cb5a1600bf78586da");
  expect(urls).toContain(origin + "/charter-yachts/69f383b73c03330912dce85b");
  expect(new Set(urls).size).toBe(urls.length);
  expect(xml).not.toMatch(/bbbbbbbbbbbbbbbbbbbbbbbb|invalid|<lastmod>/);
  for (const url of [origin + yachtPath, urls.at(-1)!]) {
    const parsed = new URL(url);
    expect(parsed.origin).toBe(origin);
    expect(parsed.search).toBe("");
    const listing = await request.get(parsed.pathname, { maxRedirects: 0 });
    expect(listing.status()).toBe(200);
    expect(headOf(await listing.text())).toContain(`rel="canonical" href="${url}"`);
  }
});

test("a browser user agent receives the canonical and the primary yacht content in the original document", async ({ request, isMobile }) => {
  test.skip(Boolean(isMobile), "Check raw browser-agent HTML once");
  for (const path of ["/", "/bvi-cabin-charter", "/captain-only-yacht-charters-bvi", yachtPath]) {
    const response = await request.get(path + marketing, {
      headers: { "user-agent": "Mozilla/5.0 Chrome/130.0.0.0 Safari/537.36" },
      maxRedirects: 0,
    });
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    expect(headOf(html), path).toContain(`rel="canonical" href="${origin}${path}"`);
    expect(html.match(/<link[^>]*rel="canonical"/gi) ?? [], path).toHaveLength(1);
    expect(html, path).toMatch(/<h1\b[^>]*>[^<]+/i);
    if (path === yachtPath) {
      expect(headOf(html)).toMatch(/<title>Fixture Catamaran \| BVI Yacht Charter<\/title>/);
      expect(headOf(html)).toContain(`property="og:url" content="${origin}${yachtPath}"`);
      expect(headOf(html)).toMatch(/name="description" content="[^"]*Fixture Catamaran/);
      expect(html.match(/<h1\b/gi) ?? []).toHaveLength(1);
      const schema = [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)]
        .map(([, value]) => JSON.parse(value));
      expect(schema).toContainEqual(expect.objectContaining({ "@type": "Service", url: origin + path }));
    }
  }
});

test("priority moves reach a healthy indexable destination without another redirect", async ({ request, isMobile }) => {
  test.skip(Boolean(isMobile), "Check HTTP redirect responses once");
  test.setTimeout(150_000);
  for (const [source, destination] of [
    ["/captain-only-yacht-charters-bvi/", "/captain-only-yacht-charters-bvi"],
    ["/bvi-cabin-charter/", "/bvi-cabin-charter"],
    ["/sail-stay-bvi/bvi-yachts/", "/managed-yachts"],
    ["/product/atlas-3/", "/charter-yachts/69f83bfe8ae166becdd09e45"],
    ["/managed-yachts/ad-astra-5-4/", "/charter-yachts/6a082e23ce6b8709506e0234"],
    ["/managed-yachts/aquatic-odyssey/", "/charter-yachts/69f83c328ae166becdd09e57"],
    ["/managed-yachts/saint-sophie/", "/charter-yachts/6a885b2c7c04d5d8b0e5fe8c"],
    ["/st-martin-anguilla-st-barths/", "/st-martin-aguilla-st-barths"],
    ["/sail-stay-bvi/bvi-villa/", "/sail-stay-bvi"],
  ]) {
    const redirect = await request.get(source + marketing, { maxRedirects: 0 });
    expect(redirect.status(), source).toBe(308);
    const url = new URL(redirect.headers().location, redirect.url());
    expect(url.pathname, source).toBe(destination);
    expect(url.search, source).toBe(marketing);
    const target = await request.get(url.href, { maxRedirects: 0 });
    expect(target.status(), destination).toBe(200);
    const head = headOf(await target.text());
    expect(head, destination).toContain(`rel="canonical" href="${origin}${destination}"`);
    expect(head, destination).not.toMatch(/<meta name="robots" content="[^"]*noindex/i);
  }
});

test("crawlers can read exclusions, and HTTP distinguishes missing, retired and temporarily unavailable pages", async ({ request, isMobile }) => {
  test.skip(Boolean(isMobile), "Check HTTP status once");
  for (const path of ["/login", "/charter-yachts?destination=bahamas", "/charter-yachts?page=2"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(200);
    expect(headOf(await response.text()), path).toMatch(/name="robots" content="noindex/);
  }
  const admin = await request.get("/admin/api-test", { maxRedirects: 0 });
  expect(admin.headers()["x-robots-tag"]).toContain("noindex");
  for (const path of ["/seo-migration-unknown-article", "/charter-yachts/not-a-yacht", "/charter-yachts/000000000000000000000000"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(404);
    const html = await response.text();
    expect(html).not.toContain('rel="canonical"');
    expect(html).toContain('name="robots" content="noindex"');
  }
  for (const path of ["/product-category/catamaran/page/3", "/product-category/catamaran/page/3/"]) {
    const retired = await request.get(path, { maxRedirects: 0 });
    expect(retired.status(), path).toBe(410);
  }
  const outage = await request.get("/charter-yachts/999999999999999999999999", { maxRedirects: 0 });
  expect(outage.status()).toBeGreaterThanOrEqual(500);
  expect(headOf(await outage.text())).toContain('name="robots" content="noindex"');
});


test("a temporary yacht error keeps a usable proposal link after hydration", async ({ page, baseURL, isMobile }) => {
  test.skip(Boolean(isMobile), "Check the error boundary once");
  await page.route(url => url.origin !== baseURL, route => route.abort());
  const result = await page.goto("/charter-yachts/999999999999999999999999");
  expect(result?.status()).toBe(500);
  await expect(page.getByRole("link", { name: "Request a charter proposal" }))
    .toHaveAttribute("href", "/request-my-yacht-proposal#enquire");
});
