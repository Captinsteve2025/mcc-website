import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Anchor, ArrowRight, BedDouble, Compass, Sailboat } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { proposalPath } from "@/lib/charter-enquiry-fields";
import { charterStyleHref } from "@/lib/charter-styles";

const path = "/caribbean-yacht-charters";
const canonical = "https://www.mycaribbeancharters.com" + path + "/";
const title = "Caribbean Yacht Charters | Crewed, All-Inclusive & Bareboat";
const description =
  "Compare private crewed, all-inclusive, captain-only, bareboat and cabin yacht charters. Explore Caribbean destinations and request a tailored yacht proposal.";
const heroImage = "/hero/bali-52-sailing.webp";
const heroAlt = "A white sailing catamaran underway at sea";
const catalogHref = "/charter-yachts";
const enquiryOrigin = "origin=" + encodeURIComponent(path + "/");
const proposalHref = `${proposalPath}?${enquiryOrigin}#enquire`;
const bviProposalHref = `${proposalPath}?destination=british-virgin-islands&${enquiryOrigin}#enquire`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: {
    title,
    description,
    url: canonical,
    type: "website",
    locale: "en_US",
    siteName: "My Caribbean Charters",
    images: [{ url: new URL(heroImage, canonical).href, width: 1200, height: 800, alt: heroAlt }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: new URL(heroImage, canonical).href, alt: heroAlt }],
  },
};

const styles = [
  {
    icon: Anchor,
    name: "Crewed and all-inclusive",
    description:
      "Hire a private yacht with a professional crew. A captain and chef can take care of sailing and meals, with inclusions and extras set out in your yacht’s quote.",
    href: charterStyleHref("crewed"),
    action: "Explore crewed charters",
  },
  {
    icon: Compass,
    name: "Captain-only",
    description:
      "A professional skipper handles the yacht while you plan meals and provisions. Ask about captain-only options in the BVI and what the skipper’s service includes.",
    href: bviProposalHref,
    action: "Ask about captain-only charters",
  },
  {
    icon: Sailboat,
    name: "Bareboat",
    description:
      "Skipper your own yacht and set the pace for your group. Your charter operator will confirm the sailing experience and qualifications required for your yacht and destination.",
    href: charterStyleHref("bareboat"),
    action: "Explore bareboat charters",
  },
  {
    icon: BedDouble,
    name: "Cabin charter",
    description:
      "Reserve a private cabin on a shared crewed yacht. It suits couples or solo travellers who want to sail the BVI without hiring the whole boat.",
    href: "/bvi-cabin-charter",
    action: "Explore BVI cabin charters",
  },
];

const mainDestinations = [
  {
    name: "British Virgin Islands",
    image: "/images/bvi-the-baths.webp",
    alt: "Granite boulders at The Baths on Virgin Gorda",
    description: "Combine short island hops with time at The Baths, snorkelling near Norman Island or a stop at Jost Van Dyke.",
    href: "/destinations/british-virgin-islands",
  },
  {
    name: "US Virgin Islands",
    image: "/images/usvi-snorkeling.webp",
    alt: "Snorkeller in clear water off a US Virgin Islands coastline",
    description: "Start in St. Thomas and spend time in St. John’s bays, with a hike or dinner ashore in Cruz Bay.",
    href: "/us-virgin-islands",
  },
  {
    name: "The Bahamas",
    image: "/images/bahamas-exumas.webp",
    alt: "Aerial view of the Exuma Cays in the Bahamas",
    description: "Explore the cays of the Exumas or sail between the harbour towns of the Abacos, depending on your boarding point and dates.",
    href: "/the-bahamas",
  },
];

const otherDestinations = [
  { name: "St. Martin", href: "/destinations/st-martin" },
  { name: "Antigua", href: "/destinations/antigua" },
  { name: "St. Vincent & the Grenadines", href: "/destinations/grenadines" },
];

const container = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8";
const heading = "font-display text-3xl font-normal italic leading-tight sm:text-4xl";
const primaryButton = "min-h-12 rounded-full px-5 text-[#061625] focus-visible:ring-offset-[#061625] sm:px-7";
const textLink =
  "inline-flex items-center gap-2 text-sm font-semibold underline decoration-[#D85F2D] underline-offset-4 focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#061625]";

export default function CaribbeanYachtChartersPage() {
  return (
    <>
      <Header />
      <article id="caribbean-charters-content" className="text-[#061625]">
        <section aria-labelledby="caribbean-charters-heading" className="relative isolate flex items-end overflow-hidden bg-[#061625] py-14 pt-36 text-white sm:min-h-[36rem] sm:pb-20 sm:pt-44 lg:min-h-[39rem]">
          <Image
            src={heroImage}
            alt={heroAlt}
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-[58%_center]"
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061625]/95 via-[#061625]/75 to-[#061625]/30" />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-28 bg-gradient-to-b from-[#061625]/85 to-transparent" />
          <div className={container}>
            <h1 id="caribbean-charters-heading" className="max-w-4xl text-balance font-display text-4xl font-normal italic leading-tight sm:text-5xl lg:text-6xl">
              Private Caribbean Yacht Charters for Families, Couples &amp; Groups
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
              Explore the islands on a private crewed yacht, hire a skipper, captain a bareboat or book a cabin on a shared charter. We’ll help you find a yacht and cruising area that suit your group and dates.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className={primaryButton}>
                <Link href={catalogHref}>Browse charter yachts <ArrowRight aria-hidden="true" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="min-h-12 rounded-full border border-white/50 bg-white/10 px-5 text-white backdrop-blur-sm hover:bg-white/25 focus-visible:ring-offset-[#061625] sm:px-7">
                <Link href={proposalHref}>Request a yacht proposal</Link>
              </Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="charter-styles-heading" className="bg-[#F8F7F4] py-12 sm:py-16">
          <div className={container}>
            <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-3">
              <h2 id="charter-styles-heading" className={heading}>Compare charter styles</h2>
              <Link href={charterStyleHref("luxury")} className={`${textLink} min-h-11`}>
                Explore Luxury Yachts <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </Link>
            </div>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {styles.map(({ icon: Icon, name, description, href, action }) => (
                <li key={name}>
                  <Card className="h-full border-[#061625]/10 shadow-none">
                    <CardContent className="flex h-full flex-col p-5 sm:p-6">
                      <Icon aria-hidden="true" className="mb-4 size-6 text-[#061625]" />
                      <h3 className="font-display text-2xl font-normal italic">{name}</h3>
                      <p className="mb-5 mt-3 text-sm leading-relaxed text-[#061625]/80">{description}</p>
                      <Link href={href} className={`${textLink} mt-auto w-fit`}>
                        {action} <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                      </Link>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-[#061625]/10 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <h3 className="font-display text-2xl font-normal italic">BVI Sail &amp; Stay</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#061625]/80">Split your time between a private yacht and a villa ashore in the British Virgin Islands.</p>
              </div>
              <Link href="/sail-stay-bvi" className={`${textLink} w-fit shrink-0`}>
                Explore BVI Sail &amp; Stay <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="caribbean-destinations-heading" className="bg-white py-12 sm:py-16">
          <div className={container}>
            <h2 id="caribbean-destinations-heading" className={heading}>Where to charter in the Caribbean</h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {mainDestinations.map(({ name, image, alt, description, href }) => (
                <li key={href} className="h-full">
                  <Card className="h-full overflow-hidden border-[#061625]/10 shadow-none">
                    <div className="relative aspect-[16/10] bg-[#061625]/10">
                      <Image src={image} alt={alt} fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 46vw, 92vw" className="object-cover" />
                    </div>
                    <CardContent className="p-5 sm:p-6">
                      <h3 className="font-display text-2xl font-normal italic">{name}</h3>
                      <p className="mb-4 mt-2 text-sm leading-relaxed text-[#061625]/80">{description}</p>
                      <Link href={href} className={textLink}>
                        Explore {name} <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                      </Link>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-xl border border-[#061625]/10 bg-[#F8F7F4] px-5 py-4">
              <h3 className="font-display text-2xl font-normal italic">More island destinations</h3>
              <ul className="mt-2 flex flex-wrap gap-x-6">
                {otherDestinations.map(({ name, href }) => (
                  <li key={href}>
                    <Link href={href} className={`${textLink} min-h-11`}>
                      {name} <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="charter-planning-heading" className="bg-[#061625] py-12 text-white sm:py-16">
          <div className={`${container} flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between`}>
            <div className="max-w-2xl">
              <h2 id="charter-planning-heading" className={heading}>Find a charter that fits your plans</h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-white/85">
                Share your dates, group size and the islands you’d like to visit. If you’re still choosing, we can help you compare options and explain what’s included.
              </p>
              <Link href="/managed-yachts" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline decoration-[#EE9739] underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]">
                Explore our managed yacht fleet <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </Link>
            </div>
            <Button asChild size="lg" className={`${primaryButton} w-fit shrink-0`}>
              <Link href={proposalHref}>Start planning your charter <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>
        </section>
      </article>
      <Footer />
    </>
  );
}
