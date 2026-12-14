import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import styles from "./lookbook.module.css";

const canonical = "https://www.mycaribbeancharters.com/top-5-hidden-gem-destinations-in-the-british-virgin-islands-for-your-next-yacht-charter";
const title = "Top 5 Hidden Gem Destinations in the British Virgin Islands for Your Next Yacht Charter";
const description = "Discover five hidden gems in the British Virgin Islands, from Great Camanoe’s quiet bays to the Norman Island Caves and Anegada’s white-sand beaches.";
const socialImage = "https://www.mycaribbeancharters.com/wp-content/uploads/2025/04/tranquil-depths-scuba-divers-reef-exploration_orig.webp";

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
    publishedTime: "2025-04-02T23:07:41+00:00",
    images: [{ url: socialImage, width: 1062, height: 800, alt: "Scuba divers exploring a reef" }],
  },
  twitter: { card: "summary_large_image", title, description, images: [socialImage] },
};

const photos = "/images/bvi-hidden-gems";
const stops = [
  {
    id: "great-camanoe",
    pill: "Great Camanoe",
    title: "Great Camanoe Island",
    description: "For a quiet stop, sail to Great Camanoe. This largely private island has no public amenities, making it a good place to spend time aboard. Explore the nearby reefs by snorkel or with a dive guide, then settle into a sheltered anchorage when conditions allow.",
    image: `${photos}/great-camanoe.webp`,
    alt: "Aerial view of Great Camanoe’s green coastline and turquoise shallows",
    highlights: ["Privacy & Exclusivity", "Snorkeling & Diving", "Cozy Anchorage"],
  },
  {
    id: "little-jost-van-dyke",
    pill: "Little Jost Van Dyke",
    title: "Little Jost Van Dyke",
    description: "A short sail from Jost Van Dyke brings you to Little Jost, where sheltered water gives you room to paddle or kayak. From nearby Diamond Cay on Jost Van Dyke itself, a short walk leads to the Bubbly Pool, a natural rock pool where incoming waves create a sea jacuzzi.",
    image: `${photos}/little-jost.webp`,
    alt: "Sailboats anchored in the turquoise water between Little Jost Van Dyke and Jost Van Dyke",
    highlights: ["Bubbly Pool", "Secluded Beaches", "Paddleboarding & Kayaking"],
  },
  {
    id: "cooper-island",
    pill: "Cooper Island",
    title: "Cooper Island",
    description: "Moor at Manchioneel Bay for a beachside cocktail or a beer from Cooper Island Beach Club’s solar-powered microbrewery. Snorkel around Cistern Point or join a local dive operator to explore the nearby wrecks in Wreck Alley.",
    image: `${photos}/cooper-island.webp`,
    alt: "Aerial view of Manchioneel Bay and moored boats off Cooper Island",
    highlights: ["Eco-Conscious Travel", "Beach Club & Cocktails", "Wreck Snorkeling & Diving"],
  },
  {
    id: "norman-island-caves",
    pill: "Norman Island Caves",
    title: "Norman Island Caves",
    description: "Pirate stories around Norman Island helped link it to Robert Louis Stevenson’s Treasure Island. Below the cliffs, tropical fish gather around the rocky cave entrances. Snorkel along the mouths of the caves or visit the nearby reefs at The Indians.",
    image: `${photos}/norman-caves.webp`,
    alt: "Dark entrances to the Norman Island Caves in a rocky cliff above blue water",
    highlights: ["Pirate Folklore", "Top BVI Snorkeling", "Underwater Caves"],
  },
  {
    id: "anegada",
    pill: "Anegada",
    title: "Anegada",
    description: "Low-lying coral and limestone give Anegada a different landscape from the rest of the BVI. Spend an afternoon on a quiet white-sand beach, try kiteboarding or bonefishing, and finish the day with fresh Anegada lobster when it’s in season.",
    image: "/images/sail-stay/anegada.webp",
    alt: "Quiet white-sand beach and turquoise sea on Anegada",
    highlights: ["Fresh Lobster", "Quiet Beaches", "Kiteboarding & Bonefishing"],
  },
];

const container = "mx-auto max-w-6xl px-4 sm:px-6";
const heading = "font-display text-3xl font-normal italic sm:text-4xl lg:text-5xl";
const imageSizes = "(min-width: 1152px) 585px, (min-width: 768px) 52vw, 100vw";

export default function HiddenGemsPage() {
  return (
    <>
      <Header />
      <div className={`${styles.page} bg-[#F8F7F4] text-[#061625]`}>
        <article aria-labelledby="hidden-gems-title">
          <div className={styles.heroTrack}>
            <header className={`${styles.hero} relative isolate flex items-end overflow-hidden bg-[#061625] text-white`}>
              <div className={styles.heroPhoto}>
                <Image src={`${photos}/hero.webp`} alt="Waves washing over the rocks at the Bubbly Pool on Jost Van Dyke, seen from above" fill priority sizes="100vw" className="object-cover object-[58%_center]" />
              </div>
              <div className={`${container} relative w-full pb-14 pt-28 sm:pb-16 lg:pb-20`}>
                <h1 id="hidden-gems-title" className="font-display text-5xl font-normal italic sm:text-6xl lg:text-7xl">Hidden Gem BVI</h1>
                <p className="mt-4 max-w-lg text-base leading-relaxed text-white sm:text-lg">Five quieter stops for a yacht charter in the British Virgin Islands, from the sheltered bays of Great Camanoe to the white sands of Anegada.</p>
              </div>
            </header>
          </div>

          <nav aria-label="Jump to a hidden gem" className="relative border-b border-[#061625]/10 bg-white">
            <ul className={`${container} flex gap-2 overflow-x-auto py-4 xl:justify-center`}>
              {stops.map((stop, index) => (
                <li key={stop.id} className="shrink-0">
                  <a href={`#${stop.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#EE9739] px-4 text-sm font-semibold transition-colors hover:bg-[#EA6F33] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#061625]">
                    <span className="tabular-nums" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    {stop.pill}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className={`${container} space-y-7 py-10 sm:space-y-10 sm:py-14 lg:py-16`}>
            {stops.map((stop, index) => (
              <section key={stop.id} id={stop.id} tabIndex={-1} aria-labelledby={`${stop.id}-title`} className={`${styles.stop} grid overflow-hidden rounded-3xl border border-[#061625]/10 bg-white md:grid-cols-2`}>
                <div className={`relative aspect-[4/3] overflow-hidden md:aspect-auto md:min-h-80 ${index % 2 === 1 ? "md:order-2" : ""}`}>
                  <Image src={stop.image} alt={stop.alt} fill sizes={imageSizes} className="object-cover" />
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                  <h2 id={`${stop.id}-title`} className={heading}>{stop.title}</h2>
                  <p className="mt-4 leading-relaxed text-[#061625]/85">{stop.description}</p>
                  <p className="mt-6 text-xs font-semibold uppercase tracking-[0.15em]">Reasons to go</p>
                  <ul className="mt-3 flex flex-wrap gap-2" aria-label="Reasons to go">
                    {stop.highlights.map(highlight => (
                      <li key={highlight} className="rounded-full border border-[#EE9739]/50 bg-[#EE9739]/15 px-3 py-1.5 text-sm font-medium">{highlight}</li>
                    ))}
                  </ul>
                  {stop.id === "norman-island-caves" && (
                    <details className="group mt-5 border-t border-[#061625]/10 pt-2">
                      <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-sm text-sm font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D85F2D] [&::-webkit-details-marker]:hidden">
                        More photos from the water <ChevronDown className="size-4 group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <div className="mt-2 grid grid-cols-2 gap-3">
                        <figure>
                          <Image src={`${photos}/indians.webp`} alt="Sailboats beside The Indians’ rocky pinnacles" width={1067} height={800} sizes="(min-width: 768px) 220px, 40vw" className="aspect-[4/3] w-full rounded-xl object-cover" />
                          <figcaption className="mt-1 text-sm">The Indians</figcaption>
                        </figure>
                        <figure>
                          <Image src={`${photos}/snorkeling.webp`} alt="Two snorkelers beside a boat in clear blue water" width={900} height={1200} sizes="(min-width: 768px) 220px, 40vw" className="aspect-[4/3] w-full rounded-xl object-cover object-[center_70%]" />
                          <figcaption className="mt-1 text-sm">Snorkeling in the BVI</figcaption>
                        </figure>
                      </div>
                    </details>
                  )}
                </div>
              </section>
            ))}

            <section id="enquire" aria-labelledby="hidden-gems-charter" className={`${styles.stop} grid overflow-hidden rounded-3xl bg-[#061625] text-white md:grid-cols-[1.1fr_1fr]`}>
              <div className="p-6 sm:p-8 lg:p-10">
                <h2 id="hidden-gems-charter" className={heading}>Plan your BVI yacht charter</h2>
                <p className="mt-4 max-w-lg leading-relaxed text-white/90">
                  Tell us which stops you’d like to visit. We’ll help you find a{" "}
                  <Link href="/charters/crewed" className="font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE9739]">crewed yacht charter</Link>
                  {" "}or a bareboat for your dates and build a route around them.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button asChild className="min-h-11 rounded-full text-[#061625]"><Link href="/#enquire">Enquire Now <ArrowRight aria-hidden="true" /></Link></Button>
                  <Button asChild variant="outline" className="h-auto min-h-11 whitespace-normal rounded-full border-white/60 bg-transparent py-2 text-white hover:bg-white/15 hover:text-white">
                    <Link href="/the-british-virgin-islands">Explore the BVI</Link>
                  </Button>
                </div>
              </div>
              <div className="relative min-h-60">
                <Image src={`${photos}/catamaran.webp`} alt="White sailing catamaran underway in the British Virgin Islands" fill sizes={imageSizes} className="object-cover object-[center_65%]" />
              </div>
            </section>
          </div>
        </article>
      </div>
      <div className={styles.footer}><Footer /></div>
    </>
  );
}
