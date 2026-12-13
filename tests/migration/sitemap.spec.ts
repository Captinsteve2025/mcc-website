import { expect, test } from "@playwright/test";

test("each public sitemap URL directly serves an indexable page with a matching canonical", async ({ request, isMobile }) => {
  test.skip(Boolean(isMobile), "Check sitemap responses once");
  test.setTimeout(120_000);
  const sitemap = await request.get("/sitemap.xml", { maxRedirects: 0 });
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()["content-type"]).toMatch(/xml/i);
  const urls = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  expect(urls.length).toBeGreaterThan(100);
  expect(new Set(urls).size).toBe(urls.length);

  // Keep concurrent requests low enough for the local fixture server.
  for (let i = 0; i < urls.length; i += 8) {
    await Promise.all(urls.slice(i, i + 8).map(async (url) => {
      const { origin, pathname, search } = new URL(url);
      expect(origin).toBe("https://www.mycaribbeancharters.com");
      expect(search).toBe("");
      const page = await request.get(pathname, { maxRedirects: 0 });
      expect(page.status(), pathname).toBe(200);
      const html = await page.text();
      const head = /<head[^>]*>([\s\S]*?)<\/head>/i.exec(html)?.[1] ?? "";
      expect(head, pathname).toContain(`rel="canonical" href="${url}"`);
      expect(html.match(/<link[^>]*rel="canonical"/gi) ?? [], pathname).toHaveLength(1);
      expect(head, pathname).toMatch(/<title>[^<]+<\/title>/i);
      expect(head, pathname).toMatch(/<meta name="description" content="[^"]+"/i);
      expect(html, pathname).not.toMatch(/<meta name="(?:robots|googlebot)" content="[^"]*\bnoindex\b/i);
      expect(page.headers()["x-robots-tag"] ?? "", pathname).not.toContain("noindex");
      await page.dispose();
    }));
  }
});
