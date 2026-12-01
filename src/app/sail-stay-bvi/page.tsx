import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Compass, House, Sailboat, Wallet } from "lucide-react";
import { Footer } from "@/components/Footer";
import { HOLD_BOOKINGS_EMAIL } from "@/lib/hold-request";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { SailStayItinerary } from "./SailStayExplorer";
import { SailStayEnquiry } from "./SailStayEnquiry";
import styles from "./sail-stay.module.css";

const mcc = "https://www.mycaribbeancharters.com";
const photos = "/images/sail-stay";
const canonical = `${mcc}/sail-stay-bvi/`;
const title = "BVI Sail & Stay | Villa and Yacht Charter Holidays";
const description = "Combine a British Virgin Islands villa stay with a private yacht charter. Explore BVI Sail & Stay holidays with personalized planning from My Caribbean Charters.";

const socialImage = {
  url: `${mcc}/wp-content/uploads/2025/02/328b237a-3c00-454c-abc3-a03b98676c8b-3_orig.webp`,
  alt: "BVI Sail and Stay yacht and villa vacation",
  width: 800,
  height: 800,
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, type: "article", siteName: "My Caribbean Charters", images: [socialImage] },
  twitter: { card: "summary_large_image", title, description, images: [socialImage] },
};

const features = [
  { icon: Sailboat, title: "Luxury Crewed Yachts", copy: "Catamarans and sailing yachts staffed by a dedicated captain and chef for effortless island hopping." },
  { icon: House, title: "Private BVI Villas", copy: "Handpicked ocean-view estates offering complete privacy, modern comforts, and panoramic Caribbean views." },
  { icon: Compass, title: "Tailored Sea-to-Land Itineraries", copy: "Split your week however you wish, combining secluded anchorages, local island exploration, and unhurried villa days. My Caribbean Charters coordinates the itinerary for your group." },
];

const planningGuides = [
  { icon: CalendarDays, title: "Best Time to Charter a Yacht in the BVI", copy: "Compare seasons, sailing conditions and quieter weeks.", href: "/best-time-bvi-yacht-charter" },
  { icon: Wallet, title: "Guide to BVI Yacht Charter Costs", copy: "Compare rates, inclusions and expenses to budget for.", href: "/bvi-yacht-charter-cost" },
];

const featuredYachts = [
  { name: "Songbird", image: "songbird.webp", href: `${mcc}/?mc_sail_stay=songbird` },
  { name: "AD ASTRA 5.4", image: "ad-astra.webp", href: `${mcc}/managed-yachts/ad-astra-5-4/` },
  { name: "Aquanimity", image: "aquanimity.webp", href: "/managed-yachts/aquanimity" },
];

const featuredVillas = [
  { name: "Nanny Cay Condo", image: "nanny-cay.webp", href: `${mcc}/?mc_sail_stay=nanny-cay-condo` },
  { name: "Frenchmans Paradise", image: "frenchmans.webp", href: `${mcc}/?mc_sail_stay=frenchmans-paradise` },
  { name: "Island Spice", image: "island-spice.webp", href: `${mcc}/?mc_sail_stay=island-spice` },
];

const container = "container mx-auto max-w-6xl px-4 sm:px-6";
const heading = "font-display text-3xl font-normal italic md:text-4xl";
const primaryPill = "h-auto min-h-12 max-w-full whitespace-normal rounded-full px-5 py-3 text-center text-[#061625] sm:px-7";
const waterPanel = "rounded-2xl border-white/30 bg-[#061625]/85 text-white backdrop-blur-sm";
const textLink = "inline-flex items-center gap-1 text-sm font-semibold underline decoration-[#061625]/40 underline-offset-4 hover:decoration-[#D85F2D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D85F2D]";

function WaterBackdrop() {
  return (
    <div className={styles.waterBackdrop} aria-hidden="true">
      <div className={styles.waterFrame}>
        <div className={styles.waterPhoto}>
          <Image src="/images/caribbean-water-bg.webp" alt="" fill sizes="100vw" className="object-cover object-center" />
          <div className="absolute inset-0 bg-[#061625]/20" />
        </div>
      </div>
    </div>
  );
}

function FeaturedCollection({ headingId, title, items, browseHref, browseLabel }: {
  headingId: string;
  title: string;
  items: typeof featuredYachts;
  browseHref: string;
  browseLabel: string;
}) {
  return (
    <section id={headingId} aria-labelledby={`${headingId}-title`} className="scroll-mt-32">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2">
        <h2 id={`${headingId}-title`} className={heading}>{title}</h2>
        <Button asChild className={primaryPill}><a href={browseHref}>{browseLabel} <ArrowUpRight aria-hidden="true" /></a></Button>
      </div>
      <ul className="grid gap-4 sm:grid-cols-3 sm:gap-5">
        {items.map(({ name, image, href }) => (
          <li key={name}>
            <Card className="overflow-hidden rounded-2xl border-[#061625]/10 bg-white text-[#061625]">
              <a className="group block focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#D85F2D]" href={href}>
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={`${photos}/${image}`} alt="" fill sizes="(min-width: 1200px) 360px, (min-width: 640px) 32vw, 100vw" className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
                </div>
                <div className="flex min-h-16 items-center justify-between gap-3 px-4 py-3">
                  <h3 className="font-display text-xl font-normal italic">{name}</h3>
                  <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
                </div>
              </a>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function SailStayPage() {
  const travelDate = new Intl.DateTimeFormat("en", { timeZone: "America/Tortola", year: "numeric", month: "numeric" }).formatToParts();
  const year = Number(travelDate.find(part => part.type === "year")?.value);
  const month = Number(travelDate.find(part => part.type === "month")?.value) - 1;

  return (
    <>
      <Header />
      <div className="bg-white text-[#061625]">
        <div className={styles.heroTrack}>
          <section className={`${styles.hero} relative isolate flex items-center overflow-hidden bg-[#061625] text-white`} aria-labelledby="sail-stay-title">
            <div className={styles.heroPhoto}>
              <Image src={`${photos}/hero.webp`} alt="" fill priority sizes="100vw" className="object-cover object-[center_57%]" />
            </div>
            <div className={styles.heroOverlay} aria-hidden="true" />
            <div className={`${container} relative py-28 md:py-36`}>
              <a href="#sail-stay-experience" className={`${styles.eyebrow} inline-flex min-h-11 items-center gap-2 rounded-full border border-white/50 bg-[#061625]/50 px-4 text-white transition-colors hover:bg-[#061625] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]`}>
                Exclusive Yacht & Villa Packages <ArrowDown className="size-3.5 shrink-0 text-[#EE9739]" aria-hidden="true" />
              </a>
              <h1 id="sail-stay-title" className="mt-5 font-display text-5xl font-normal leading-none sm:text-6xl lg:text-7xl">SAIL+STAY</h1>
              <p className="mt-2 font-display text-2xl italic sm:text-4xl">Yacht & Villas Experiences</p>
              <p className="mt-6 max-w-lg text-base font-medium leading-relaxed text-white/95 sm:text-lg">The best of Sea & Shore, Seamlessly Combined</p>
              <Button asChild size="lg" className={`mt-7 ${primaryPill}`}>
                <a href="#featured-villas">Explore Yachts & Villas <ArrowDown aria-hidden="true" /></a>
              </Button>
            </div>
          </section>
        </div>

        <section id="sail-stay-experience" aria-label="The Sail and Stay experience" className={`${styles.waterSection} scroll-mt-24`}>
          <WaterBackdrop />
          <div className={`${container} grid gap-4 py-10 sm:grid-cols-3 sm:gap-5 md:py-14`}>
            {features.map(({ icon: Icon, title: name, copy }) => (
              <Card key={name} className={waterPanel}>
                <CardContent className="p-5 lg:p-7">
                  <span className="mb-4 inline-flex size-11 items-center justify-center rounded-full bg-[#EE9739] text-[#061625]">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <CardTitle className="font-display text-xl font-normal italic leading-snug lg:text-2xl">{name}</CardTitle>
                  <p className="mt-2 text-sm leading-relaxed text-white/95">{copy}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section aria-labelledby="sail-stay-editorial" className={`${container} py-14 md:py-20`}>
          <div className="mx-auto max-w-3xl text-center">
            <p className={`${styles.eyebrow} inline-block rounded-full bg-[#F8F7F4] px-4 py-2`}>4 Nights at Sea · 3 Nights Ashore</p>
            <h2 id="sail-stay-editorial" className={`mt-4 ${heading}`}>The Best of the BVI, By Sail & By Villa</h2>
            <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-[#061625]/80">
              Immerse yourself in the ultimate blend of luxury sailing and serene island living. Spend four unforgettable nights island-hopping aboard a private crewed catamaran, followed by three restorative days unwinding in a private ocean-view villa.
            </p>
          </div>
          <div className="mt-10 md:mt-14" aria-labelledby="sample-itinerary">
            <h3 id="sample-itinerary" className={`mb-4 ${heading}`}>Your Sample 8-Day Itinerary</h3>
            <SailStayItinerary />
          </div>
        </section>

        <section aria-labelledby="sail-stay-options" className={styles.waterSection}>
          <WaterBackdrop />
          <div className={`${container} py-10 md:py-14`}>
            <Card className={waterPanel}>
              <CardContent className="grid items-start gap-5 p-6 sm:p-8 md:grid-cols-[1fr_2fr] md:gap-10">
                <h2 id="sail-stay-options" className={heading}>How Sail & Stay Works</h2>
                <div className="space-y-4 leading-relaxed text-white/95">
                  <p>A Sail & Stay itinerary combines time aboard a private yacht with time ashore in a BVI villa. The number of yacht and villa nights can be tailored around availability, travel dates, group size and budget.</p>
                  <p>A popular example is four nights aboard a private catamaran followed by three nights in a villa, but this is a sample rather than a fixed package. We can also reverse the order, adjust the number of nights, and recommend yacht and villa combinations that fit your group.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section id="planning-guides" aria-labelledby="planning-guides-title" className={`${container} scroll-mt-28 py-12 md:py-16`}>
          <h2 id="planning-guides-title" className={`mb-5 ${heading}`}>Planning Your Dates and Budget?</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {planningGuides.map(({ icon: Icon, title, copy, href }) => (
              <li key={href}>
                <Link href={href} className="group flex h-full items-start gap-4 rounded-2xl border border-[#061625]/15 bg-[#F8F7F4] p-4 shadow-sm transition-colors hover:border-[#D85F2D] hover:bg-[#EE9739]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D85F2D] sm:p-6">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#EE9739]"><Icon className="size-5" aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-xl italic">{title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-[#061625]/80">{copy}</span>
                    <span className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-full border border-[#061625]/20 bg-white px-3 text-xs font-semibold group-hover:border-[#D85F2D]">Read guide <ArrowRight className="size-4" aria-hidden="true" /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className={`mt-6 ${primaryPill}`}>
            <a href="#lets-start-planning">Design Your Sail & Stay Package <ArrowRight aria-hidden="true" /></a>
          </Button>
        </section>

        <div className="bg-[#F8F7F4]">
          <div className={`${container} space-y-10 py-14 md:space-y-14 md:py-20`}>
            <FeaturedCollection headingId="featured-yachts" title="Featured BVI Yachts" items={featuredYachts} browseHref={`${canonical}bvi-yachts/`} browseLabel="Browse BVI yachts" />
            <p className="text-sm leading-relaxed text-[#061625]/80">Yacht and villa combinations are subject to availability. This package excludes Christmas and New Year’s weeks. <a className={textLink} href={`${mcc}/booking-process/`}>See how booking works <ArrowUpRight className="size-4" aria-hidden="true" /></a></p>
            <FeaturedCollection headingId="featured-villas" title="Featured BVI Villas" items={featuredVillas} browseHref={`${canonical}bvi-villa/`} browseLabel="Browse BVI villas" />
          </div>
        </div>

        <section id="lets-start-planning" aria-labelledby="sail-stay-enquiry" className="scroll-mt-20 bg-[#061625] text-white">
          <div className={`${container} grid gap-7 py-12 md:py-16 lg:grid-cols-[1fr_2fr] lg:gap-10`}>
            <div>
              <h2 id="sail-stay-enquiry" className={heading}>Plan Your BVI Sail & Stay</h2>
              <p className="mt-4 max-w-md leading-relaxed text-white/90">Tell us how you’d like to split your time. Our charter team will put together yacht and villa options for your group.</p>
              <a href="https://wa.me/17865201558" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/50 px-4 text-sm font-semibold transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]">WhatsApp +1 786-520-1558 <ArrowUpRight className="size-4" aria-hidden="true" /></a>
              <p className="mt-4 text-sm leading-relaxed">
                Email{" "}
                <a href={`mailto:${HOLD_BOOKINGS_EMAIL}`} className="rounded underline decoration-white/60 underline-offset-4 hover:decoration-[#EE9739] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]">
                  {HOLD_BOOKINGS_EMAIL}
                </a>
              </p>
            </div>
            <SailStayEnquiry year={year} month={month} />
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
