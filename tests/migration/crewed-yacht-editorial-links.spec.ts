import { expect, test } from "@playwright/test";

const pages = [
  {
    path: "/secluded-anchorages-in-the-bvi",
    title: "7 Secluded Anchorages in the BVI for Quiet Nights Under Sail",
    section: "Explore this itinerary on a crewed yacht",
    yachts: [
      { name: "Aquanimity", href: "/managed-yachts/aquanimity" },
      { name: "ATLAS", href: "/managed-yachts/atlas" },
      { name: "Athena", href: "/charter-yachts/6a873c1014a03f6e63589afd" },
    ],
  },
  {
    path: "/all-inclusive-crewed-yacht-charters-in-the-caribbean",
    title: "All-Inclusive Caribbean Crewed Yacht Charters | Browse the Fleet",
    section: "Compare all-inclusive crewed yachts",
    yachts: [
      { name: "Athena", href: "/charter-yachts/6a873c1014a03f6e63589afd" },
      { name: "Adeona", href: "/charter-yachts/69f34bbdb5a1600bf7858714" },
    ],
  },
  {
    path: "/antigua",
    title: "Antigua Yacht Charters | My Caribbean Charters",
    section: "Antigua crewed yachts",
    yachts: [{ name: "Adeona", href: "/charter-yachts/69f34bbdb5a1600bf7858714" }],
  },
];

for (const entry of pages) {
  test.describe(entry.path, () => {
    for (const width of [1440, 768, 390, 320]) {
      test(`featured yacht links at ${width}px`, async ({ page, isMobile }) => {
        test.skip(Boolean(isMobile) !== (width <= 390), "Run on the matching device profile");
        await page.setViewportSize({ width, height: 900 });
        expect((await page.goto(entry.path))?.status()).toBe(200);
        await expect(page).toHaveTitle(entry.title);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          "href",
          `https://www.mycaribbeancharters.com${entry.path}`,
        );

        const section = page.getByRole("region", { name: entry.section });
        await expect(section).toBeVisible();
        for (const yacht of entry.yachts) {
          const link = section.getByRole("link", { name: `View ${yacht.name}`, exact: true });
          await expect(link).toBeVisible();
          await expect(link).toHaveAttribute("href", yacht.href);
        }

        const bounds = await section.boundingBox();
        expect(bounds?.x).toBeGreaterThanOrEqual(0);
        expect((bounds?.x ?? 0) + (bounds?.width ?? Infinity)).toBeLessThanOrEqual(width);
      });
    }
  });
}
