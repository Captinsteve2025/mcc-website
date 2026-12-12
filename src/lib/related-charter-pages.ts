type CharterPage = { href: `/${string}`; label: string };

// List only published canonical paths. Add a page to its group to link it from
// the other pages in that group. New templates can render RelatedCharterLinks.
const groups: readonly (readonly CharterPage[])[] = [
  [
    { href: "/the-british-virgin-islands", label: "British Virgin Islands yacht charters" },
    { href: "/the-best-caribbean-yacht-charter-itineraries-for-families", label: "7-day BVI family yacht charter itinerary" },
    { href: "/bvi-yacht-charter-cost", label: "BVI yacht charter cost guide" },
    { href: "/best-time-bvi-yacht-charter", label: "Best time to charter in the BVI" },
  ],
  [
    { href: "/st-martin-aguilla-st-barths", label: "St. Martin, Anguilla and St. Barths yacht charters" },
    { href: "/a-7-night-journey", label: "7-night St. Martin and St. Barths itinerary" },
    { href: "/charters/bareboat", label: "Caribbean bareboat charters" },
  ],
];

export function getRelatedCharterPages(path: string) {
  const group = groups.find((pages) => pages.some(({ href }) => href === path));
  return group?.filter(({ href }) => href !== path) ?? [];
}
