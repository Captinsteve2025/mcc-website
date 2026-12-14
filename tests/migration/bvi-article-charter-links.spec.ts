import { expect, test } from "@playwright/test";

const journeys = [
  {
    path: "/top-5-hidden-gem-destinations-in-the-british-virgin-islands-for-your-next-yacht-charter",
    section: "Plan your BVI yacht charter",
    link: "crewed yacht charter",
    target: "/charters/crewed",
    heading: "Crewed Charters",
  },
  {
    path: "/secluded-anchorages-in-the-bvi",
    section: "Explore this itinerary on a crewed yacht",
    link: "browse the BVI charter fleet",
    target: "/charter-yachts?destination=british-virgin-islands",
    heading: "Browse Live Charter Yachts",
  },
  {
    path: "/the-best-caribbean-yacht-charter-itineraries-for-families",
    section: "Practical tips for sailing with children",
    link: "Browse BVI yachts for families",
    target: "/charter-yachts?fit=families",
    heading: "BVI Yachts for Families",
  },
];

for (const { path, section, link, target, heading } of journeys) {
  test(`${link} opens the intended charter page`, async ({ page, isMobile }) => {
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

    await charterLink.click();
    // The Families shortlist assembles its results from the catalogue before navigation finishes.
    await expect(page).toHaveURL(target, { timeout: 20_000 });
    await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();
  });
}
