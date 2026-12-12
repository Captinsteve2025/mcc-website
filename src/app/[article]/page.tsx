import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RelatedCharterLinks } from "@/components/RelatedCharterLinks";
import { absoluteUrl, archiveHref, displayDate, getArticle } from "../charter-yacht-blog/content";
import styles from "../charter-yacht-blog/article.module.css";

type Props = { params: Promise<{ article: string }> };

async function articleForRoute({ params }: Props) {
  const record = await getArticle((await params).article);
  if (!record) notFound();
  return record;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { author, published, modified, tags, seo, image } = await articleForRoute(props);
  return {
    title: seo.title,
    description: seo.description,
    robots: seo.robots.length ? seo.robots.join(", ") : undefined,
    alternates: { canonical: seo.canonical },
    openGraph: {
      type: "article",
      siteName: "My Caribbean Charters",
      url: seo.canonical,
      title: seo.ogTitle || seo.title,
      description: seo.ogDescription || seo.description,
      images: [{ url: absoluteUrl(seo.ogImage), alt: seo.ogImageAlt || image.alt }],
      publishedTime: published,
      modifiedTime: modified,
      authors: [author],
      tags,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.twitterTitle || seo.ogTitle || seo.title,
      description: seo.twitterDescription || seo.ogDescription || seo.description,
      images: [absoluteUrl(seo.twitterImage)],
    },
  };
}

export default async function CharterBlogArticle(props: Props) {
  const article = await articleForRoute(props);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.seo.description,
    url: article.seo.canonical,
    mainEntityOfPage: article.seo.canonical,
    image: absoluteUrl(article.image.src),
    datePublished: article.published,
    dateModified: article.modified,
    author: { "@type": article.author === "My Caribbean Charters" ? "Organization" : "Person", name: article.author },
    publisher: { "@type": "Organization", name: "My Caribbean Charters", url: absoluteUrl("/") },
    keywords: article.tags,
  };

  return (
    <>
      <Header />
      <article className="bg-[#F8F7F4] text-[#061625]" data-blog-article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
        <header className="bg-[#061625] text-white">
          <div className="container mx-auto max-w-5xl px-4 pb-8 pt-24 sm:px-6 md:pb-10 md:pt-28">
            <a href={archiveHref()} className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline decoration-[#EE9739] underline-offset-4 focus-visible:outline-[#EE9739]">
              <ArrowLeft className="size-4" aria-hidden="true" /> Charter Yacht Blog
            </a>
            <h1 className="font-display text-4xl font-normal italic leading-tight sm:text-5xl lg:text-6xl">{article.title}</h1>
            <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/85">
              <time dateTime={article.published}>{displayDate(article.date)}</time>
              <span>{article.author}</span>
            </p>
          </div>
        </header>
        <div className="container mx-auto max-w-5xl px-4 pt-6 sm:px-6 md:pt-8">
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#061625] sm:aspect-[16/8]">
            <Image src={article.image.src} alt={article.image.alt} fill priority unoptimized className="object-cover" />
          </div>
        </div>
        <div className="container mx-auto max-w-3xl px-4 py-9 sm:px-6 md:py-14">
          { /* The importer strips scripts, handlers, unsafe URLs and WordPress styles. */ }
          <div className={styles.body} dangerouslySetInnerHTML={{ __html: article.body }} />
          <RelatedCharterLinks path={`/${article.slug}`} className="mt-10 border-t border-[#061625]/15 pt-6" />
          <aside className="mt-10 rounded-2xl bg-[#061625] p-6 text-white sm:p-8">
            <h2 className="font-display text-3xl font-normal italic">Plan your Caribbean charter</h2>
            <Link href="/charter-yachts" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#EE9739] px-4 py-2 text-sm font-semibold text-[#061625] hover:bg-[#EA6F33] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]">
              Explore charter yachts <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </article>
      <Footer />
    </>
  );
}
