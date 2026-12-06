import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { archiveHref, archivePageCount, articles, displayDate, pageSize } from "./content";
import type { ArticleSummary } from "./content";

const articleHref = (article: ArticleSummary) => `/${article.slug}`;

function ArticleDate({ article }: { article: ArticleSummary }) {
  return <time className="text-sm font-medium text-[#061625]/75" dateTime={article.date}>{displayDate(article.date)}</time>;
}

// Use document navigation for the archive and posts so each URL receives
// its own metadata instead of reusing streamed tags from the previous page.
function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-[#061625]/10 bg-white shadow-sm">
      <a href={articleHref(article)} className="block h-full focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#EE9739]">
        <div className="relative aspect-[16/10] bg-[#061625]">
          <Image src={article.image.src} alt={article.image.alt} fill className="object-cover"
            sizes="(min-width: 1152px) 365px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
        </div>
        <div className="space-y-3 p-5 sm:p-6">
          <ArticleDate article={article} />
          <h2 className="font-display text-2xl leading-tight group-hover:underline group-hover:decoration-[#EE9739] group-hover:underline-offset-4">
            {article.title}
          </h2>
          <p className="text-sm leading-relaxed text-[#061625]/80">{article.summary}</p>
        </div>
      </a>
    </article>
  );
}

export function BlogArchive({ page }: { page: number }) {
  const entries = articles.slice((page - 1) * pageSize, page * pageSize);
  const featured = page === 1 ? entries[0] : undefined;
  const firstPageLink = Math.max(1, Math.min(page - 2, archivePageCount - 4));
  const numberedPages = Array.from({ length: Math.min(5, archivePageCount) }, (_, index) => firstPageLink + index);

  return (
    <>
      <Header />
      <div data-blog-archive className="bg-[#F8F7F4] text-[#061625]">
        <section className="bg-[#061625] text-white">
          <div className="container mx-auto max-w-6xl px-4 pb-12 pt-28 sm:px-6 md:pb-16 md:pt-32">
            <h1 className="font-display text-4xl font-normal italic sm:text-5xl lg:text-6xl">Charter Yacht Blog</h1>
            <p className="mt-4 max-w-xl leading-relaxed text-white/90">
              Yacht charter itineraries, island guides and advice from our team in the British Virgin Islands.
            </p>
          </div>
        </section>
        <div className="container mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
          {featured && (
            <article className="mb-8 overflow-hidden rounded-2xl border border-[#061625]/10 bg-white shadow-sm md:mb-10">
              <a href={articleHref(featured)} className="group grid focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#EE9739] md:grid-cols-[1.35fr_1fr]">
                <div className="relative aspect-[16/10] min-h-full bg-[#061625]">
                  <Image src={featured.image.src} alt={featured.image.alt} fill priority className="object-cover"
                    sizes="(min-width: 1152px) 645px, (min-width: 768px) 58vw, 100vw" />
                </div>
                <div className="flex flex-col items-start justify-center gap-4 p-6 md:p-8 lg:p-10">
                  <ArticleDate article={featured} />
                  <h2 className="font-display text-3xl font-normal italic leading-tight group-hover:underline group-hover:decoration-[#EE9739] group-hover:underline-offset-4 lg:text-4xl">
                    {featured.title}
                  </h2>
                  <p className="leading-relaxed text-[#061625]/85">{featured.summary}</p>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold" aria-hidden="true">
                    Read the article <ArrowRight className="size-4" />
                  </span>
                </div>
              </a>
            </article>
          )}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(featured ? entries.slice(1) : entries).map((article) => <ArticleCard key={article.slug} article={article} />)}
          </div>
          <nav aria-label="Blog pages" className="mx-auto mt-10 flex w-full flex-wrap items-center justify-center gap-2 sm:gap-3">
            {page > 1 && <a href={archiveHref(page - 1)} aria-label="Previous page" rel="prev" className="inline-grid size-11 place-items-center rounded-full border border-[#061625]/20 bg-white hover:border-[#061625] focus-visible:outline-[#EE9739]"><ArrowLeft className="size-4" aria-hidden="true" /></a>}
            {numberedPages.map((number) => number === page
              ? <span key={number} aria-current="page" aria-label={`Page ${number}`} className="inline-grid size-11 place-items-center rounded-full bg-[#EE9739] font-semibold">{number}</span>
              : <a key={number} href={archiveHref(number)} aria-label={`Page ${number}`} className="inline-grid size-11 place-items-center rounded-full border border-[#061625]/20 bg-white font-semibold hover:border-[#061625] focus-visible:outline-[#EE9739]">{number}</a>)}
            {page < archivePageCount && <a href={archiveHref(page + 1)} aria-label="Next page" rel="next" className="inline-grid size-11 place-items-center rounded-full border border-[#061625]/20 bg-white hover:border-[#061625] focus-visible:outline-[#EE9739]"><ArrowRight className="size-4" aria-hidden="true" /></a>}
          </nav>
        </div>
      </div>
      <Footer />
    </>
  );
}
