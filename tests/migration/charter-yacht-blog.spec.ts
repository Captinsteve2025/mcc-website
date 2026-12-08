import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";
import blog from "../../src/content/blog/_index.json";
import latest from "../../src/content/blog/sail-and-stay-bvi-the-ultimate-8-day.json";

checkMigrationPage({
  path: "/charter-yacht-blog",
  content: "[data-blog-archive]",
  heading: "Charter Yacht Blog",
  title: blog.seo.title,
  description: blog.seo.description,
  canonical: blog.seo.canonical.replace(/\/$/, ""),
  callsToAction: [{ name: "Next page", href: "/charter-yacht-blog/page/2" }],
});

test("opens the blog from the site navigation", async ({ page, isMobile }) => {
  await page.setViewportSize({ width: isMobile ? 320 : 1024, height: 800 });
  await page.goto("/");
  if (isMobile) {
    await page.getByRole("button", { name: "Open navigation menu" }).click();
  }

  const navigation = page.getByRole("navigation", { name: isMobile ? "Mobile navigation" : "Main navigation" });
  const blogLink = navigation.getByRole("link", { name: "Blog", exact: true });
  await expect(blogLink).toBeVisible();
  await expect(blogLink).toHaveAttribute("href", "/charter-yacht-blog");
  await blogLink.click();
  await expect(page).toHaveURL(/\/charter-yacht-blog$/);
  await expect(page.getByRole("heading", { name: "Charter Yacht Blog", level: 1 })).toBeVisible();
  if (isMobile) {
    await expect(navigation).toBeHidden();
  }
});

test("navigates between archive pages and keeps the original article path", async ({ page }) => {
  await page.goto("/charter-yacht-blog");
  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page).toHaveURL(/\/charter-yacht-blog\/page\/2$/);
  await expect(page.locator('[aria-current="page"]')).toHaveText("2");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.mycaribbeancharters.com/charter-yacht-blog/page/2");
  await page.getByRole("link", { name: "Previous page" }).click();
  await expect(page).toHaveURL(/\/charter-yacht-blog$/);
  await page.locator("[data-blog-archive] article").first().getByRole("link").click();
  await expect(page).toHaveURL(new RegExp(`/${latest.slug}$`));
  await expect(page.locator("[data-blog-article] h1")).toHaveText(latest.title);
  await expect(page).toHaveTitle(latest.seo.title);
  const canonical = page.locator('link[rel="canonical"]');
  await expect(canonical).toHaveCount(1);
  await expect(canonical).toHaveAttribute("href", latest.seo.canonical.replace(/\/$/, ""));
  const socialImage = page.locator('meta[property="og:image"]');
  await expect(socialImage).toHaveCount(1);
  await expect(socialImage).toHaveAttribute("content", new URL(latest.seo.ogImage, latest.seo.canonical).href);
  await expect(page.locator("[data-blog-article] time")).toHaveAttribute("datetime", latest.published);
  await expect(page.getByRole("link", { name: "Explore charter yachts", exact: true })).toHaveAttribute("href", "/charter-yachts");
  expect(await page.locator("[data-blog-article] h1").evaluate((heading) =>
    heading.getBoundingClientRect().right <= document.documentElement.clientWidth)).toBe(true);
});

test("exposes indexable article URLs and rejects unknown pages", async ({ request, isMobile }) => {
  test.skip(Boolean(isMobile), "Run HTTP checks once on desktop");
  const sitemap = await request.get("/charter-yacht-blog/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml).toContain(latest.seo.canonical.replace(/\/$/, ""));
  expect(xml).toContain("https://www.mycaribbeancharters.com/the-best-caribbean-yacht-charter-itineraries-for-families");
  expect(xml).not.toContain("jay-ellis-proves-one-suit");
  expect((await request.get("/charter-yacht-blog/page/12")).status()).toBe(200);
  expect((await request.get("/charter-yacht-blog/page/13")).status()).toBe(404);
  expect((await request.get("/charter-yacht-blog/page/1", { maxRedirects: 0 })).status()).toBe(308);
  expect((await request.get("/not-a-charter-yacht-blog-post")).status()).toBe(404);
});
