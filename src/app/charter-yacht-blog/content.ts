import "server-only";
import { cache } from "react";
import type { Metadata } from "next";
import index from "@/content/blog/_index.json";

import { canonicalUrl, MCC_ORIGIN as site } from "@/lib/seo";
export const archivePath = "/charter-yacht-blog";
export const archiveTitle = index.seo.title || "Yacht Charter Blog | BVI & Caribbean Travel Guides";
export const archiveDescription = index.seo.description ||
  "Explore Caribbean yacht charter itineraries, island guides and expert advice from My Caribbean Charters.";
export const articles = index.articles;
export type ArticleSummary = (typeof articles)[number];

export type Article = ArticleSummary & {
  body: string;
  published: string;
  modified: string;
  categories: string[];
  tags: string[];
  seo: {
    title: string;
    description: string;
    canonical: string;
    robots: string[];
    ogTitle?: string;
    ogDescription?: string;
    ogImage: string;
    ogImageAlt?: string;
    twitterTitle?: string;
    twitterDescription?: string;
    twitterImage: string;
  };
};

const articleBySlug = new Map(articles.map((article) => [article.slug, article]));
export const pageSize = 10;
export const archivePageCount = Math.ceil(articles.length / pageSize);

export function archiveHref(page = 1): `/${string}` {
  return page === 1 ? archivePath : `${archivePath}/page/${page}`;
}

export const getArticle = cache(async (slug: string): Promise<Article | null> => {
  const entry = articleBySlug.get(slug);
  if (!entry || entry.existingRoute) return null;
  const article: Article = (await import(`@/content/blog/${entry.slug}.json`)).default;
  const canonical = new URL(article.seo.canonical);
  // Preserve an intentional cross-site canonical if the source has one.
  const ownHost = ["www.mycaribbeancharters.com", "mycaribbeancharters.com"].includes(canonical.hostname);
  return {
    ...article,
    seo: {
      ...article.seo,
      canonical: ownHost ? canonicalUrl(`/${canonical.pathname.replace(/^\/+/, "")}`) : canonical.href,
    },
  };
});

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
export function displayDate(date: string) {
  return dateFormat.format(new Date(date));
}

export function absoluteUrl(path: string) {
  return new URL(path, site).href;
}

export function archiveMetadata(page = 1): Metadata {
  const canonical = canonicalUrl(archiveHref(page));
  const title = page === 1 ? archiveTitle : `${archiveTitle} – Page ${page}`;
  const description = page === 1 ? archiveDescription : `${archiveDescription} Page ${page}.`;
  const image = articles[(page - 1) * pageSize].image;
  return {
    title,
    description,
    alternates: { canonical },
    robots: index.seo.robots || undefined,
    openGraph: {
      type: "website", title, description, url: canonical, siteName: "My Caribbean Charters",
      images: [{ url: absoluteUrl(image.src), alt: image.alt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [absoluteUrl(image.src)] },
  };
}
