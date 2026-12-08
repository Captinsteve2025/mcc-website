import { expect, test } from "@playwright/test";

test("the public sitemap lists indexable destinations and the blog once", async ({ request, isMobile }) => {
  test.skip(Boolean(isMobile), "Check crawler responses once");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), ([, url]) => url);
  const origin = "https://www.mycaribbeancharters.com";
  expect(urls).toEqual(expect.arrayContaining([
    `${origin}/`,
    `${origin}/destinations`,
    `${origin}/the-british-virgin-islands`,
    `${origin}/st-martin-aguilla-st-barths`,
    `${origin}/the-bahamas/`,
    `${origin}/charter-yacht-blog/`,
    `${origin}/secluded-anchorages-in-the-bvi/`,
  ]));
  expect(new Set(urls).size).toBe(urls.length);
  expect(urls.every((url) => url.startsWith(`${origin}/`))).toBe(true);
  expect(xml).not.toMatch(/\/(?:api|admin|product)\/|\/destinations\/st-martin</);

  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain(`Sitemap: ${origin}/sitemap.xml`);
});
