import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { proposalPath } from "@/lib/charter-enquiry-fields";
import reviews from "./reviews.json";

const title = "Yacht Charter Reviews | My Caribbean Charters";
const description =
  "Read guest reviews and experiences with My Caribbean Charters and discover our personalized approach to private yacht charter planning in the Caribbean.";
const canonical = "https://www.mycaribbeancharters.com/reviews/";
const proposalHref = `${proposalPath}?origin=%2Freviews%2F#enquire`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: {
    title,
    description,
    url: canonical,
    type: "website",
    siteName: "My Caribbean Charters",
  },
};

export default function ReviewsPage() {
  return (
    <>
      <Header />
      <article>
        <section className="relative isolate overflow-hidden bg-[#061625] px-4 pb-16 pt-32 text-center text-white md:pb-24 md:pt-40">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[url('/images/caribbean-water-bg.webp')] bg-cover bg-center opacity-20"
          />
          <h1 className="font-display text-4xl italic sm:text-5xl lg:text-6xl">
            Yacht Charter Reviews
          </h1>
        </section>

        <section aria-labelledby="guest-reviews" className="bg-[#F8F7F4] py-12 md:py-20">
          <div className="container mx-auto px-4 lg:px-8">
            <h2 id="guest-reviews" className="mb-8 text-center font-display text-3xl italic md:mb-12 md:text-4xl">
              What People Say!
            </h2>
            <ul className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-6 md:grid-cols-2">
              {reviews.map(({ author, paragraphs, source, photo, lang }) => (
                <li key={author} className="rounded-xl border border-border bg-card p-6 md:p-8">
                  <figure>
                    <blockquote cite={source} lang={lang} className="space-y-3 leading-relaxed">
                      {paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </blockquote>
                    <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                      <Image src={photo} alt="" width={48} height={48} unoptimized className="shrink-0 rounded-full" />
                      <a
                        href={source}
                        aria-label={`${author} on Facebook`}
                        className="inline-flex items-center gap-1 rounded-sm text-sm font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
                      >
                        {author}
                        <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                      </a>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="enquire" className="scroll-mt-20 bg-[#061625] px-4 py-14 text-center text-white">
          <h2 className="mb-5 font-display text-3xl italic md:text-4xl">Plan Your Caribbean Charter</h2>
          <Button asChild size="lg" variant="outline" className="border-white bg-white hover:border-white">
            <a href={proposalHref}>Request a yacht proposal</a>
          </Button>
        </section>
      </article>
      <Footer />
    </>
  );
}
