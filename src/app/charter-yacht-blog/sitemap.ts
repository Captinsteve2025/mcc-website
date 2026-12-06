import type { MetadataRoute } from "next";
import { absoluteUrl, archiveHref, archivePageCount, articles, getArticle } from "./content";

export default async function blogSitemap(): Promise<MetadataRoute.Sitemap> {
  const archivePages = Array.from({ length: archivePageCount }, (_, index) => ({
    url: absoluteUrl(`${archiveHref(index + 1)}/`),
  }));
  const postPages = await Promise.all(articles.map(async (entry) => {
    if (entry.existingRoute) return { url: absoluteUrl(`/${entry.slug}/`) };
    const article = await getArticle(entry.slug);
    if (!article || article.seo.robots.some((directive) => ["none", "noindex"].includes(directive))) return null;
    if (article.seo.canonical !== absoluteUrl(`/${entry.slug}/`)) return null;
    return { url: article.seo.canonical, lastModified: article.modified };
  }));
  return [...archivePages, ...postPages.filter((page) => page !== null)];
}
