import type { MetadataRoute } from "next";
import { absoluteUrl } from "./charter-yacht-blog/content";
import blogSitemap from "./charter-yacht-blog/sitemap";
import { destinationGuides } from "./destinations/destination-guides";
import { regionalGuides } from "./destinations/regional-guides";

const publicPages = [
  "/",
  "/about-andrea-expert-caribbean-yacht-broker/",
  "/all-inclusive-crewed-yacht-charters-in-the-caribbean/",
  "/best-time-bvi-yacht-charter/",
  "/booking-process/",
  "/bvi-cabin-charter/",
  "/bvi-yacht-charter-cost/",
  "/captain-only-yacht-charters-bvi/",
  "/caribbean-yacht-charters/",
  "/charter-yachts",
  "/charters/bareboat/",
  "/charters/crewed/",
  "/charters/luxury/",
  "/contact-us/",
  "/destinations",
  "/faq/",
  "/ipanema-58-cabin-charter/",
  "/lagoon-620-cabin-charter/",
  "/managed-yachts",
  "/managed-yachts/aquanimity",
  "/managed-yachts/atlas",
  "/privacy-policy/",
  "/request-my-yacht-proposal/",
  "/reviews/",
  "/sail-stay-bvi/",
  "/the-best-caribbean-yacht-charter-itineraries-for-families/",
  "/the-ultimate-7-night-bahamas-yacht-charter-itinerary/",
  "/training",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const guides = destinationGuides.map(({ href }) =>
    href === "/the-bahamas" || href === "/us-virgin-islands" ? `${href}/` : href,
  );
  const regions = Object.values(regionalGuides).map(({ path }) => path);
  const entries = new Map((await blogSitemap()).map((entry) => [entry.url, entry]));
  for (const path of [...publicPages, ...guides, ...regions]) {
    const url = absoluteUrl(path);
    if (!entries.has(url)) entries.set(url, { url });
  }
  return [...entries.values()];
}
