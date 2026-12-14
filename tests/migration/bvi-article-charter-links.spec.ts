import { expect, test } from "@playwright/test";

const journeys = [
  {
    path: "/top-5-hidden-gem-destinations-in-the-british-virgin-islands-for-your-next-yacht-charter",
    section: "Plan your BVI yacht charter",
    link: "crewed yacht charter",
    target: "/charters/crewed",
  },
  {
    path: "/secluded-anchorages-in-the-bvi",
    section: "Explore this itinerary on a crewed yacht",
    link: "browse the BVI charter fleet",
    target: "/charter-yachts?destination=british-virgin-islands",
  },
  {
    path: "/the-best-caribbean-yacht-charter-itineraries-for-families",
    section: "Practical tips for sailing with children",
    link: "Browse BVI yachts for families",
    target: "/charter-yachts?fit=families",
  },
];

for (const { path, section, link, target } of journeys) {
  test(`${link} links to the intended charter page`, async ({ page, isMobile }) => {
    expect((await page.goto(path))?.status()).toBe(200);
    const region = page.getByRole("region", { name: section, exact: true });
    const charterLink = region.getByRole("link", { name: link, exact: true });
    await expect(charterLink).toHaveAttribute("href", target);

    for (const width of isMobile ? [390, 320] : [1440, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(charterLink).toBeVisible();
      const bounds = await charterLink.boundingBox();
      expect(bounds?.x ?? -1).toBeGreaterThanOrEqual(0);
      expect((bounds?.x ?? 0) + (bounds?.width ?? Infinity)).toBeLessThanOrEqual(width);
    }
  });
}
