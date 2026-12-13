import type { MetadataRoute } from "next";
import { canonicalUrl } from "@/lib/seo";
import { stays } from "./sail-stay-bvi/[stay]/stay-detail-data";
import blogSitemap from "./charter-yacht-blog/sitemap";
import { destinationGuides } from "./destinations/destination-guides";
import { regionalGuides } from "./destinations/regional-guides";

const publicPages: `/${string}`[] = [
  "/",
  "/about-andrea-expert-caribbean-yacht-broker",
  "/all-inclusive-crewed-yacht-charters-in-the-caribbean",
  "/best-time-bvi-yacht-charter",
  "/booking-process",
  "/bvi-cabin-charter",
  "/bvi-yacht-charter-cost",
  "/captain-only-yacht-charters-bvi",
  "/caribbean-yacht-charters",
  "/charter-yachts",
  "/charters/bareboat",
  "/charters/crewed",
  "/charters/luxury",
  "/charters/sail-stay",
  "/contact-us",
  "/destinations",
  "/faq",
  "/ipanema-58-cabin-charter",
  "/lagoon-620-cabin-charter",
  "/managed-yachts",
  "/managed-yachts/aquanimity",
  "/managed-yachts/atlas",
  "/privacy-policy",
  "/request-my-yacht-proposal",
  "/reviews",
  "/sail-stay-bvi",
  "/the-best-caribbean-yacht-charter-itineraries-for-families",
  "/the-ultimate-7-night-bahamas-yacht-charter-itinerary",
  "/training",
  "/training/articles/catamaran-charter-certification-europe",
  "/training/articles/nauticed-vs-rya-certification",
  "/training/articles/skipper-certification-requirements",
  "/training/articles/why-st-martin-catamaran-training",
  "/training/day-skipper",
  "/training/day-skipper-st-martin",
  "/training/nauticed-prerequisites",
  "/training/nauticed/bareboat-charter-master",
  "/training/nauticed/captain-rank",
  "/training/nauticed/catamaran-sailing-confidence",
  "/training/nauticed/skipper-large-powerboat",
  "/training/nauticed/slc-license",
  "/training/offshore-passages",
  "/training/owner-program",
  ...stays.map(({ id }) => `/sail-stay-bvi/${id}` as const),
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const guides = destinationGuides.map(({ href }) => href);
  const regions = Object.values(regionalGuides).map(({ path }) => path);
  const entries = new Map((await blogSitemap()).map((entry) => [entry.url, entry]));
  for (const path of [...publicPages, ...guides, ...regions]) {
    const url = canonicalUrl(path);
    if (!entries.has(url)) entries.set(url, { url });
  }
  return [...entries.values()];
}
