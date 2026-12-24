import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle, MessagesSquare, Phone, Quote } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Logo } from "@/components/Logo";
import { CharterConcierge, ConciergeTrigger } from "@/components/concierge/CharterConcierge";
import { FavouriteCount } from "@/components/concierge/FavouriteControls";
import { advisorFixtureMode } from "@/lib/concierge/preview";
import { advisorPath } from "@/lib/concierge/favourites";
import { canonicalUrl } from "@/lib/seo";
import reviews from "../reviews/reviews.json";
import PriceExamples from "./PriceExamples";
import styles from "./advisor.module.css";

const title = "BVI Crewed Yacht Charter Advisor | My Caribbean Charters";
const description = "Discover luxury crewed catamarans in the BVI with MCC's AI Charter Advisor. Compare yachts, save your favourites and speak with local charter experts.";
const hero = "/images/cabin-charter/lagoon-51-hero.webp";
const alt = "Lagoon 51 sailing catamaran anchored in clear Caribbean water beside a rocky bay";
const canonical = canonicalUrl(advisorPath);
const preview = process.env.VERCEL_ENV !== "production";

export const metadata: Metadata = {
  title, description, alternates: { canonical },
  robots: preview ? { index: false, follow: false } : undefined,
  openGraph: {
    type: "website", title, description, url: canonical, siteName: "My Caribbean Charters",
    images: [{ url: canonicalUrl(hero), width: 1920, height: 1438, alt }],
  },
  twitter: { card: "summary_large_image", title, description, images: [canonicalUrl(hero)] },
};

const steps = [
  { title: "Tell us about your charter", detail: "Start with your group size. Add dates, budget and the things you love doing on the water." },
  { title: "Discover your matches", detail: "See which yachts fit your plans, why they suit you and what a week aboard could cost." },
  { title: "Save your Favourites", detail: "Compare yachts, share your shortlist and ask an MCC expert to check your dates." },
];

const featuredReviews = ["Rickie Slate Anderson", "Betsy Bills Forbes", "Sheri Green Youn"].flatMap((author) => {
  const review = reviews.find((entry) => entry.author === author);
  return review ? [review] : [];
});

export default function AdvisorPage() {
  return <CharterConcierge advisor preview={preview} examples={advisorFixtureMode()} destination="british-virgin-islands">
    <div className="bg-[#F8F7F4] text-[#061625]" id="charter-advisor">
      <section className={styles.hero} aria-labelledby="advisor-title">
        <div className={styles.photo}>
          <Image src={hero} alt={alt} fill priority sizes="(min-width: 900px) 72vw, 100vw" className="object-cover" />
        </div>
        <header className={styles.header}>
          <Link href="/" aria-label="My Caribbean Charters home"><Logo className="!h-11 sm:!h-14" /></Link>
          <div className="flex items-center gap-2 sm:gap-4">
            <a className="hidden items-center gap-2 text-sm font-medium hover:underline md:flex" href="tel:+17865201558">
              <Phone className="size-4" aria-hidden="true" /> +1 786 520 1558
            </a>
            <ConciergeTrigger view="favourites" className="inline-flex items-center gap-2 rounded-full border border-white/55 bg-[#061625]/35 px-2 sm:px-4 min-h-11 text-sm font-medium backdrop-blur-sm hover:bg-[#061625]/65">
              <FavouriteCount />
            </ConciergeTrigger>
            <ConciergeTrigger view="expert" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#EE9739] px-2 sm:pr-4 text-sm font-semibold text-[#061625]">
              <Image src="/images/advisor/andrea-gonzalez.webp" alt="" width={34} height={34} className="size-8 rounded-full object-cover" />
              <span className="max-sm:sr-only">Talk to Andrea</span>
            </ConciergeTrigger>
          </div>
        </header>
        <div className={styles.copy}>
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#EE9739]">
            <span className="h-px w-8 bg-current" /> AI Charter Advisor
          </p>
          <h1 id="advisor-title" className="mt-4 text-balance font-display font-normal italic"><span>Find Your Perfect</span> <span>Crewed Yacht</span> in the BVI</h1>
          <p className={styles.description}>Tell our AI Charter Advisor about your group, dates and budget. Discover yachts matched to your holiday, with local Caribbean charter experts available whenever you need them.</p>
          <div className={styles.actions}>
            <ConciergeTrigger className="bg-[#EE9739] text-[#061625] hover:bg-[#EA6F33] active:bg-[#D85F2D]">
              Find My Perfect Yacht <ArrowRight className="size-[18px]" aria-hidden="true" />
            </ConciergeTrigger>
            <ConciergeTrigger view="expert" className="border border-white/65 bg-white/5 hover:bg-white/15">
              <MessageCircle className="size-[18px]" aria-hidden="true" /> Talk to a Charter Expert
            </ConciergeTrigger>
          </div>
        </div>
      </section>

      <section aria-labelledby="steps-title" className="mx-auto max-w-6xl px-6 py-11 text-center">
        <h2 id="steps-title" className="font-display text-4xl italic">How it works</h2>
        <ol className="mt-7 grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#061625]/15">
          {steps.map(({ title, detail }, index) => <li key={title} className="mx-auto max-w-sm md:px-5 lg:px-6">
            <div className="mb-2 flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-[#EE9739]" />
              <span className="font-display text-xl italic">0{index + 1}</span>
              <span className="h-px w-8 bg-[#EE9739]" />

            </div>
            <h3 className="font-display text-2xl italic">{title}</h3>
            <p className="mt-2 text-[15px] leading-normal text-[#061625]/80">{detail}</p>
          </li>)}
        </ol>
      </section>
      {preview ? <PriceExamples samples={advisorFixtureMode()} /> : (
      <section aria-labelledby="help-title" className="bg-white px-6 py-12 sm:py-16">
        <div className="mx-auto flex max-w-5xl flex-col items-start gap-7 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 id="help-title" className="text-balance font-display text-3xl italic sm:text-4xl">Speak with our team in Tortola</h2>
            <p className="mt-4 leading-relaxed text-[#061625]/80">Our local charter brokers can help you choose a yacht, confirm availability and arrange your charter. A courtesy hold is only in place once MCC confirms it.</p>
          </div>
          <ConciergeTrigger view="expert" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-[#EE9739] px-5 text-sm font-semibold hover:bg-[#EA6F33]">
            <MessagesSquare aria-hidden="true" className="size-5" /> Contact an MCC broker
          </ConciergeTrigger>
        </div>
      </section>
      )}
      <section aria-labelledby="advisor-reviews-title" className="bg-[#F8F7F4] px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 id="advisor-reviews-title" className="font-display text-3xl italic sm:text-4xl">What Our Guests Say</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#061625]/75">
              Real feedback from guests who trusted MCC to help plan their Caribbean charter.
            </p>
          </div>
          <div className="mt-9 grid gap-5 md:grid-cols-3 md:gap-6">
            {featuredReviews.map((review) => (
              <figure key={review.author} className="flex h-full flex-col rounded-xl border border-[#061625]/10 bg-white p-6 shadow-sm sm:p-7">
                <Quote aria-hidden="true" className="size-7 text-[#EE9739]" strokeWidth={1.5} />
                <blockquote cite={review.source} className="mt-4 flex-1">
                  <p className="line-clamp-6 text-[15px] leading-relaxed text-[#061625]/85">
                    &ldquo;{review.paragraphs[0]}&rdquo;
                  </p>
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-[#061625]/10 pt-4">
                  <Image src={review.photo} alt="" width={44} height={44} unoptimized className="size-11 shrink-0 rounded-full object-cover" />
                  <div>
                    <p className="text-sm font-semibold text-[#061625]">{review.author}</p>
                    <p className="text-xs text-[#061625]/60">MCC charter guest</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-9 text-center">
            <Link href="/reviews" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#061625] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#102F49] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]">
              Read More Reviews <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </section>
      <Footer showLogin />
    </div>
  </CharterConcierge>;
}
