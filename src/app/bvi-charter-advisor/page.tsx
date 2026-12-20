import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, MessageCircle, MessagesSquare, Phone, Sailboat, SlidersHorizontal } from "lucide-react";
import { Logo } from "@/components/Logo";
import { CharterConcierge, ConciergeTrigger } from "@/components/concierge/CharterConcierge";
import { FavouriteCount } from "@/components/concierge/FavouriteControls";
import { advisorFixtureMode } from "@/lib/concierge/preview";
import { advisorPath } from "@/lib/concierge/favourites";
import { MCC_BOOKINGS_EMAIL } from "@/lib/bookings-contact";
import { canonicalUrl } from "@/lib/seo";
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
  { Icon: SlidersHorizontal, title: "Tell us about your charter", detail: "Start with your group size. Add dates, budget and the things you love doing on the water." },
  { Icon: Sailboat, title: "Discover your matches", detail: "See which yachts fit your plans, why they suit you and what a week aboard could cost." },
  { Icon: Heart, title: "Save your Favourites", detail: "Compare yachts, share your shortlist and ask an MCC expert to check your dates." },
];

export default function AdvisorPage() {
  return <CharterConcierge advisor preview={preview} examples={advisorFixtureMode()} destination="british-virgin-islands">
    <div className="bg-[#F8F7F4] text-[#061625]" id="charter-advisor">
      <section className={styles.hero} aria-labelledby="advisor-title">
        <div className={styles.photo}>
          <Image src={hero} alt={alt} fill priority sizes="(min-width: 900px) 72vw, 100vw" className="object-cover" />
        </div>
        <header className={styles.header}>
          <Link href="/" aria-label="My Caribbean Charters home"><Logo className="!h-11 sm:!h-14" /></Link>
          <div className="flex items-center gap-7">
            <a className="hidden items-center gap-2 text-sm font-medium hover:underline md:flex" href="tel:+17865201558">
              <Phone className="size-4" aria-hidden="true" /> +1 786 520 1558
            </a>
            <ConciergeTrigger view="favourites" className="inline-flex items-center gap-2 rounded-full border border-white/55 bg-[#061625]/35 px-4 text-sm font-medium backdrop-blur-sm hover:bg-[#061625]/65">
              <FavouriteCount />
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

      <section aria-labelledby="steps-title" className="mx-auto max-w-6xl px-6 py-12 text-center sm:py-16">
        <h2 id="steps-title" className="font-display text-4xl italic">How it works</h2>
        <ol className="mt-9 grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#061625]/15">
          {steps.map(({ Icon, title, detail }, index) => <li key={title} className="mx-auto max-w-sm md:px-6 lg:px-9">
            <div className="mb-4 flex items-center justify-center gap-3">
              <span className="font-display text-xl italic">0{index + 1}</span>
              <span className="h-px w-8 bg-[#EE9739]" />
              <Icon aria-hidden="true" strokeWidth={1.45} className="size-8" />
            </div>
            <h3 className="font-display text-2xl italic">{title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-[#061625]/80">{detail}</p>
          </li>)}
        </ol>
        <ConciergeTrigger className="mt-9 inline-flex items-center gap-2 rounded-full border border-[#061625]/50 px-6 text-sm font-semibold hover:bg-white">
          Open the Advisor <ArrowRight className="size-4" aria-hidden="true" />
        </ConciergeTrigger>
      </section>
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
      <footer className="bg-[#061625] px-5 py-8 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm">
          <p>My Caribbean Charters · Tortola, BVI</p>
          <a className="inline-flex items-center break-all hover:underline" href={"mailto:" + MCC_BOOKINGS_EMAIL}>{MCC_BOOKINGS_EMAIL}</a>
          <a className="inline-flex items-center hover:underline" href="tel:+17865201558">+1 786 520 1558</a>
          <Link className="inline-flex items-center hover:underline" href="/privacy-policy">Privacy Policy</Link>
        </div>
      </footer>
    </div>
  </CharterConcierge>;
}
