import { expect, test } from "@playwright/test";

type MigrationPage = {
  path: string;
  content: string;
  heading: string;
  title: string;
  description: string;
  canonical: string;
  callsToAction: { name: string; href: string }[];
  linkCheckTimeout?: number;
  expectNoIndex?: boolean;
};

export function checkMigrationPage(spec: MigrationPage) {
  test.describe(spec.path, () => {
    for (const width of [1440, 768, 390, 320]) {
      test(`content and calls to action at ${width}px`, async ({ page, isMobile }) => {
        test.skip(Boolean(isMobile) !== (width <= 390), "Run at the matching desktop or mobile device profile");

        await page.setViewportSize({ width, height: width <= 390 ? 844 : 900 });
        const response = await page.goto(spec.path);
        expect(response?.status(), spec.path).toBe(200);

        const content = page.locator(spec.content);
        await expect(content.getByRole("heading", { level: 1 })).toHaveText(spec.heading);
        for (const { name, href } of spec.callsToAction) {
          const link = content.getByRole("link", { name, exact: true });
          await expect(link).toBeVisible();
          await expect(link).toHaveAttribute("href", href);
        }

        const images = content.locator("img:visible");
        await expect.poll(() => images.count(), "Visible page photography").toBeGreaterThan(0);
        for (const image of await images.all()) {
          await image.scrollIntoViewIfNeeded();
          // Lazy-loading heuristics vary by browser and viewport. Request the
          // same image explicitly so this check measures decoding.
          await image.evaluate((element: HTMLImageElement) => {
            element.loading = "eager";
          });
          await expect.poll(
            () => image.evaluate((element: HTMLImageElement) => element.naturalWidth),
            { message: `Decode image ${await image.getAttribute("src")}`, timeout: 10_000 },
          ).toBeGreaterThan(0);
        }

        await expect.poll(() => page.evaluate(() => {
          const { clientWidth, scrollWidth } = document.documentElement;
          return Math.max(scrollWidth, document.body.scrollWidth) - clientWidth;
        }), { message: `Horizontal overflow at ${width}px` }).toBe(0);
      });
    }

    test("metadata, canonical and in-scope internal links", async ({ page, request, isMobile }) => {
      test.skip(Boolean(isMobile), "Run HTTP and metadata checks once on desktop");
      if (spec.linkCheckTimeout) test.setTimeout(spec.linkCheckTimeout);

      const response = await page.goto(spec.path);
      expect(response?.status(), spec.path).toBe(200);
      await expect(page).toHaveTitle(spec.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", spec.description);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", spec.canonical);
      const robots = await page.locator('meta[name="robots"], meta[name="googlebot"]').evaluateAll(
        tags => tags.map(tag => tag.getAttribute("content") ?? "").join(", "),
      );
      if (spec.expectNoIndex) expect(robots).toMatch(/\bnoindex\b/i);
      else expect(robots).not.toMatch(/\bnoindex\b/i);
      expect(response?.headers()["x-robots-tag"] ?? "").not.toMatch(/\bnoindex\b/i);

      const content = page.locator(spec.content);
      const links = await content.locator("a[href]").evaluateAll((elements) =>
        elements.map((element) => (element as HTMLAnchorElement).href),
      );
      const current = new URL(page.url());
      for (const href of new Set(links)) {
        const target = new URL(href);
        if (target.origin !== current.origin) continue;

        const linkedPage = await request.get(target.href, { timeout: spec.linkCheckTimeout });
        expect(linkedPage.status(), href).toBe(200);
        if (target.hash) {
          const id = decodeURIComponent(target.hash.slice(1));
          const found = await page.evaluate(({ html, id }) => {
            const doc = new DOMParser().parseFromString(html, "text/html");
            return doc.getElementById(id) !== null;
          }, { html: await linkedPage.text(), id });
          expect(found, `${href} fragment target`).toBe(true);
        }
        await linkedPage.dispose();
      }
    });
  });
}
