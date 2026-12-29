import { expect, test } from "@playwright/test";

test("serves the homepage fonts locally and defers the decorative background", async ({ page, baseURL }) => {
  const remoteFonts: string[] = [];
  await page.route(url => url.origin !== baseURL, route => {
    const request = route.request();
    if (["font", "stylesheet"].includes(request.resourceType())) remoteFonts.push(request.url());
    return route.abort();
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  expect(remoteFonts).toEqual([]);
  const fonts = await page.evaluate(() => performance.getEntriesByType("resource")
    .filter(entry => entry.name.endsWith(".woff2") && new URL(entry.name).origin === location.origin));
  expect(fonts.length).toBeGreaterThan(0);
  const background = page.locator('img[src*="caribbean-water-bg"]');
  await expect(background).toHaveAttribute("loading", "lazy");
  await expect(page.locator('link[rel="preload"][imagesrcset*="caribbean-water-bg"]')).toHaveCount(0);
});

for (const width of [1440, 768, 390, 320]) {
  test(`the homepage loads one hero video and lets visitors pause it at ${width}px`, async ({ page, isMobile }) => {
    test.skip(Boolean(isMobile) !== (width < 768), "Run at the matching device profile");
    await page.setViewportSize({ width, height: 900 });
    const requestedVideos = new Set<string>();
    page.on("request", (request) => {
      const { pathname } = new URL(request.url());
      if (pathname.endsWith(".mp4")) requestedVideos.add(pathname);
    });

    await page.goto("/");
    const video = page.locator("video");
    const resolution = width < 768 ? 480 : 720;
    const source = `/images/homepage/caribbean-charter-${resolution}p.mp4`;
    await expect(video).toHaveAttribute("src", source);
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0);
    expect(await video.evaluate((element: HTMLVideoElement) => element.videoHeight)).toBe(resolution);
    expect([...requestedVideos]).toEqual([source]);
    await page.getByRole("button", { name: "Pause background video" }).click();
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.paused)).toBe(true);
  });
}

test("the homepage shows the matching hero poster when reduced motion is preferred", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const poster = page.locator('picture img[src*="caribbean-charter-desktop-poster.webp"]');
  const expectedPoster = isMobile ? "caribbean-charter-mobile-poster.avif" : "caribbean-charter-desktop-poster.webp";
  await expect(poster).toHaveAttribute("fetchpriority", "high");
  await expect(page.locator('picture source[srcset$="caribbean-charter-mobile-poster.webp"]')).toHaveCount(1);
  await expect.poll(() => poster.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
  expect(await poster.evaluate((element: HTMLImageElement) => element.currentSrc)).toContain(expectedPoster);
  await expect(page.locator("video")).toHaveCount(0);
});
