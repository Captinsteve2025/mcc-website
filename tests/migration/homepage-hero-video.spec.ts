import { expect, test } from "@playwright/test";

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
    if (width < 768) {
      const play = page.getByRole("button", { name: "Play background video" });
      await expect(play).toBeVisible();
      await expect(video).toHaveCount(0);
      expect([...requestedVideos]).toEqual([]);
      await play.click();
    }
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
  const expectedPoster = `caribbean-charter-${isMobile ? "mobile" : "desktop"}-poster.webp`;
  await expect.poll(() => poster.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
  expect(await poster.evaluate((element: HTMLImageElement) => element.currentSrc)).toContain(expectedPoster);
  await expect(page.locator("video")).toHaveCount(0);
});
