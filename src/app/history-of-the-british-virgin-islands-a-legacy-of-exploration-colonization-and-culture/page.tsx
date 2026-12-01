import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Anchor, ArrowDown, ArrowRight, Compass, Utensils } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import styles from "./history.module.css";

const mcc = "https://www.mycaribbeancharters.com";
const slug = "history-of-the-british-virgin-islands-a-legacy-of-exploration-colonization-and-culture";
const canonical = `${mcc}/${slug}/`;
const title = "History of the British Virgin Islands: A Legacy of Exploration, Colonization, and Culture";
const description = "Explore the history of the British Virgin Islands, from Indigenous settlement and European exploration to piracy, emancipation, and the culture of the BVI today.";
const socialImage = `${mcc}/wp-content/uploads/2025/04/boys-jost-van-dyke_orig.webp`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: {
    title,
    description,
    type: "article",
    url: canonical,
    siteName: "My Caribbean Charters",
    publishedTime: "2025-04-02T22:00:35+00:00",
    images: [{ url: socialImage, width: 1067, height: 800, alt: title }],
  },
  twitter: { card: "summary_large_image", title, description, images: [socialImage] },
};

const eras = [
  { id: "taino-carib", date: "Pre-1493", label: "Taíno & Carib" },
  { id: "columbus", date: "1493", label: "Columbus" },
  { id: "pirates", date: "1600s", label: "Pirates" },
  { id: "sugar-emancipation", date: "1672–1834", label: "Sugar & Emancipation" },
  { id: "modern-bvi", date: "1950–Today", label: "Modern BVI" },
];

const milestones = [
  { date: "1672", title: "British Control", copy: "England took control of Tortola and Jost Van Dyke. Virgin Gorda and Anegada were formally annexed in 1680." },
  { date: "1700s", title: "Sugarcane Era", copy: "Sugar plantations expanded under British rule, built on the forced labor of enslaved Africans." },
  { date: "1834", title: "Emancipation", copy: "The British abolition law took effect on August 1, a date commemorated across the territory today." },
];

const container = "container mx-auto max-w-6xl px-4 sm:px-6";
const heading = "font-display text-3xl font-normal italic md:text-4xl";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.16em]";
const body = "leading-relaxed text-[#061625]/85";
const fleet = "/charter-yachts";
const crewed = `${mcc}/all-inclusive-crewed-yacht-charters-in-the-caribbean/`;
const bareboat = `${mcc}/explore-bareboat-charters-in-the-bvi-beyond/`;

export default function BviHistoryPage() {
  return (
    <>
      <Header />
      <article className={`${styles.page} bg-white text-[#061625]`}>
        <div className={styles.heroTrack}>
          <section className={`${styles.hero} relative isolate flex items-end overflow-hidden bg-[#061625] text-white`} aria-labelledby="bvi-history-title">
            <div className={styles.heroPhoto}>
              <Image src="/images/bvi-history/cave.webp" alt="Looking from a sea cave toward sunlit water at Norman Island" fill priority sizes="100vw" className="object-cover object-[center_55%]" />
            </div>
            <div className={styles.heroShade} aria-hidden="true" />
            <div className={`${container} relative pb-12 pt-24 md:pb-16`}>
              <h1 id="bvi-history-title" className="max-w-3xl font-display text-4xl font-normal italic sm:text-5xl lg:text-7xl">History of the British Virgin Islands</h1>
              <p className="mt-4 max-w-xl leading-relaxed text-white/95 sm:text-lg">From Indigenous seafarers and stories of hidden treasure to emancipation and the traditions that shape island life today.</p>
              <a href="#taino-carib" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/60 bg-[#061625]/45 px-4 text-sm font-semibold transition-colors hover:bg-[#061625] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]">Explore the eras <ArrowDown className="size-4" aria-hidden="true" /></a>
            </div>
          </section>
        </div>

        <nav aria-label="History eras" className={`${styles.eraBar} border-b border-[#061625]/10 bg-[#F8F7F4] shadow-sm`}>
          <ul className={`${container} ${styles.eraRail} flex items-center gap-2 overflow-x-auto py-3 lg:justify-center`}>
            {eras.map(({ id, date, label }) => (
              <li key={id} className="shrink-0">
                <a href={`#${id}`} className="inline-flex min-h-11 items-center gap-1 rounded-full border border-[#061625]/20 bg-white px-3 text-sm font-semibold transition-colors hover:border-[#D85F2D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D85F2D]">
                  {date} · {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={`${container} py-12 md:py-16`}>
          <Card className="overflow-hidden rounded-2xl border-[#061625]/15 bg-[#F8F7F4] text-[#061625]">
            <CardContent className="grid p-0 md:grid-cols-2">
              <section id="taino-carib" tabIndex={-1} className={`${styles.era} p-6 sm:p-8 lg:p-10`} aria-labelledby="taino-title">
                <p className={eyebrow}>Before 1493</p>
                <h2 id="taino-title" className={`mt-3 ${heading}`}>Taíno and Carib histories</h2>
                <p className={`mt-4 ${body}`}>Indigenous communities lived in and traveled through the Virgin Islands long before European ships arrived. Archaeological finds on Tortola point to early Arawakan-speaking communities. Taíno and Carib peoples are part of the wider Caribbean history of fishing, farming, and trade by canoe.</p>
                <p className={`mt-4 ${body}`}>Dozens of close-set islands and cays, with sheltered bays and passages such as the Sir Francis Drake Channel, made travel by water a part of island life for centuries.</p>
              </section>
              <section id="columbus" tabIndex={-1} aria-labelledby="columbus-title" className={`${styles.era} border-t border-[#061625]/10 bg-white p-6 sm:p-8 md:border-l md:border-t-0 lg:p-10`}>
                <p className="font-display text-6xl leading-none text-[#061625] md:text-7xl">1493</p>
                <h2 id="columbus-title" className={`mt-3 ${heading}`}>Columbus sights the islands</h2>
                <p className={`mt-4 ${body}`}>Christopher Columbus sighted the Virgin Islands on his second Atlantic voyage. He named the island group for Saint Ursula and her legendary companions. The voyage recorded a European encounter with an archipelago already shaped by Indigenous travel and settlement.</p>
              </section>
            </CardContent>
          </Card>
        </div>

        <section id="pirates" tabIndex={-1} aria-labelledby="pirates-title" className={`${styles.era} bg-[#F8F7F4]`}>
          <div className={`${container} grid gap-7 py-12 md:grid-cols-[1.1fr_1fr] md:items-center md:gap-10 md:py-16`}>
            <div>
              <p className={eyebrow}>1600s and early 1700s</p>
              <h2 id="pirates-title" className={`mt-3 ${heading}`}>Pirates, privateers, and Norman Island</h2>
              <p className={`mt-4 ${body}`}>Hidden coves and sheltered anchorages offered cover to ships moving through the Caribbean during the age of piracy. Stories of buried treasure still surround Norman Island and its sea caves. Blackbeard appears in local lore, and Norman Island is often cited as a possible inspiration for <cite>Treasure Island</cite>.</p>
            </div>
            <aside aria-labelledby="sailor-note" className="rounded-2xl border border-[#EE9739]/50 bg-[#EE9739]/15 p-6 sm:p-8">
              <Anchor className="size-6" aria-hidden="true" />
              <h3 id="sailor-note" className="mt-3 font-display text-2xl font-normal italic">Sailor’s Note</h3>
              <p className={`mt-3 ${body}`}>A private crewed or bareboat charter lets you follow these same channels and reach quiet coves and anchorages accessible only by boat.</p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                <a href={crewed} className="underline underline-offset-4 hover:decoration-[#D85F2D]">Private crewed charters</a>
                <a href={bareboat} className="underline underline-offset-4 hover:decoration-[#D85F2D]">Bareboat charters</a>
              </div>
            </aside>
          </div>
        </section>

        <section id="sugar-emancipation" tabIndex={-1} aria-labelledby="emancipation-title" className={`${styles.era} ${container} py-12 md:py-16`}>
          <h2 id="emancipation-title" className={heading}>Sugar, colonial rule, and emancipation</h2>
          <ol className="mt-6 grid gap-3 md:grid-cols-3">
            {milestones.map(({ date, title, copy }) => (
              <li key={date} className="rounded-2xl border border-[#061625]/15 border-t-4 border-t-[#EE9739] bg-[#F8F7F4] px-5 py-4">
                <h3 className="font-semibold">{date} · {title}</h3>
                <p className={`mt-2 text-sm ${body}`}>{copy}</p>
              </li>
            ))}
          </ol>
          <div className={`mt-6 max-w-3xl space-y-4 ${body}`}>
            <p>Colonial wealth depended on a system of enslavement and violence. Africans and their descendants sustained cultural traditions across generations, shaping the music, food, and community life of the Virgin Islands.</p>
            <p>The 1834 law was followed by a system of compulsory apprenticeship, which ended in 1838. Formerly enslaved Virgin Islanders built free communities. As plantation agriculture declined, many households turned to farming, fishing, and boatbuilding. Generations of Virgin Islanders continued to press for a greater say in local government.</p>
          </div>
        </section>

        <section id="modern-bvi" tabIndex={-1} aria-labelledby="modern-title" className={`${styles.era} bg-[#F8F7F4]`}>
          <div className={`${container} py-12 md:py-16`}>
            <p className={eyebrow}>1950–Today</p>
            <h2 id="modern-title" className={`mt-3 ${heading}`}>Modern BVI, on land and at sea</h2>
            <p className={`mt-4 max-w-3xl ${body}`}>The Legislative Council was restored in 1950 after Virgin Islanders pressed for representation. Tourism and financial services later became major parts of the economy. Today, communities across Tortola, Virgin Gorda, Anegada, and Jost Van Dyke keep island traditions visible in the places visitors come ashore.</p>
            <div className="mt-7 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
              <figure className="overflow-hidden rounded-2xl border border-[#061625]/15 bg-white">
                <Image src="/images/bvi-history/emancipation-festival.webp" alt="Performer in a colorful feathered costume during the BVI Emancipation Festival" width={1536} height={1025} sizes="(min-width: 1152px) 655px, (min-width: 1024px) 60vw, 100vw" className="h-auto w-full" />
                <figcaption className="px-4 py-3 text-sm"><strong>BVI Emancipation Festival</strong> · <a className="underline underline-offset-4" href="https://mirageaccessoriesvi.com/blogs/festival-tips/festival-2025">Photo via Mirage Accessories</a></figcaption>
              </figure>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <div className="rounded-2xl border border-[#061625]/15 bg-white p-5">
                  <Utensils className="size-5" aria-hidden="true" />
                  <h3 className="mt-2 font-display text-2xl italic">At the table</h3>
                  <p className={`mt-2 ${body}`}>Look for fungi, a cornmeal staple traditionally made with okra, as well as roti and fresh seafood. Festival food stalls and local restaurants are places to try them.</p>
                </div>
                <div className="rounded-2xl border border-[#061625]/15 bg-white p-5">
                  <Compass className="size-5" aria-hidden="true" />
                  <h3 className="mt-2 font-display text-2xl italic">Ashore and afloat</h3>
                  <p className={`mt-2 ${body}`}>The annual Emancipation Festival remembers freedom through music, dance, and public celebrations. A sailing itinerary can make time for local events, waterfront stops, and conversations ashore.</p>
                </div>
              </div>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <li><a className="font-semibold underline underline-offset-4" href="https://bvi.gov.vg/sites/default/files/final_draft_-_virgin_islands_culture_heritage_policy_strategy_-_14_feb_2023_1.pdf#page=83">Virgin Islands history and culture</a></li>
              <li><a className="font-semibold underline underline-offset-4" href="https://otlcharters.com/virgin-island-stops/the-caves/">Norman Island cave photo</a></li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="history-charter" className={`${container} py-12 md:py-16`}>
          <div className="rounded-2xl border border-[#EE9739]/50 bg-[#EE9739]/15 p-6 sm:p-8 md:p-10">
            <h2 id="history-charter" className={heading}>Experience the BVI With Local Charter Experts</h2>
            <p className={`mt-3 max-w-2xl ${body}`}>From crewed catamarans and bareboat charters to flotillas and managed yachts, our team helps you plan every leg on the water.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild className="min-h-11 rounded-full text-[#061625]"><Link href="/destinations/british-virgin-islands">BVI Yacht Charters <ArrowRight aria-hidden="true" /></Link></Button>
              <Button asChild variant="outline" className="min-h-11 rounded-full"><Link href={fleet}>Crewed &amp; Bareboat Fleet</Link></Button>
              <Button asChild variant="outline" className="h-auto min-h-11 max-w-full whitespace-normal rounded-full py-2 text-center"><a href={`${mcc}/contact-us/`}>Contact My Caribbean Charters</a></Button>
            </div>
          </div>
        </section>
      </article>
      <div className={styles.footer}><Footer /></div>
    </>
  );
}
