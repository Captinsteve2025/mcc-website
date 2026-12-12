import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronDown, Mail, MapPin, Phone } from "lucide-react";
import { CharterConcierge, ConciergeTrigger } from "@/components/concierge/CharterConcierge";
import { Footer } from "@/components/Footer";
import { charterStyleIcons } from "@/components/charter-style-icons";
import { Header } from "@/components/Header";
import { RelatedCharterLinks } from "@/components/RelatedCharterLinks";
import { MCC_BOOKINGS_EMAIL } from "@/lib/bookings-contact";
import { proposalPath } from "@/lib/charter-enquiry-fields";
import { charterStyleHref, charterStyles } from "@/lib/charter-styles";
import { charterContent } from "../charter-content";
import { FeaturedYachtSelection } from "../FeaturedYachtSelection";
import { CrewedSpecialOffers } from "../CrewedSpecialOffers";
import { CrewedConciergeBar } from "../CrewedConciergeBar";

type PageProps = { params: Promise<{ style: string }> };

function findCharterStyle(slug: string) {
  return charterStyles.find((style) => style.slug === slug);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const charter = findCharterStyle((await params).style);
  if (!charter) notFound();

  const site = "https://www.mycaribbeancharters.com";
  const url = site + charterStyleHref(charter.slug);
  const title = `Caribbean ${charter.name} | My Caribbean Charters`;

  return {
    title,
    description: charter.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "My Caribbean Charters",
      title,
      description: charter.description,
      url,
      images: [site + charter.image],
    },
  };
}

export default async function CharterPage({ params }: PageProps) {
  const charter = findCharterStyle((await params).style);
  if (!charter) notFound();

  const content = charterContent[charter.slug];
  const Icon = charterStyleIcons[charter.slug];
  const email = `mailto:${MCC_BOOKINGS_EMAIL}?subject=${encodeURIComponent(
    `Caribbean ${charter.name} enquiry`,
  )}`;

  const proposal = `${proposalPath}?origin=${encodeURIComponent(charterStyleHref(charter.slug) + "/")}#enquire`;
  const heroAction = "mt-7 inline-flex items-center gap-3 rounded-full bg-[#EE9739] px-6 py-3 font-semibold text-[#061625] transition-colors hover:bg-[#EA6F33]";

  const pageContent = (
    <>
      <Header compact />
      <article>
        <section className="relative isolate flex min-h-[32rem] items-end overflow-hidden bg-[#061625] text-white md:min-h-[38rem]">
          <Image
            src={charter.image}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: content.imagePosition }}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,#061625bf_0%,transparent_25%,#06162582_45%,#061625_100%)]" />
          <div className="container relative mx-auto px-5 pb-12 pt-28 md:px-8 md:pb-16">
            <Link
              href="/#charter-styles"
              className="mb-5 flex w-fit items-center gap-2 text-sm text-white/90 hover:text-white hover:underline"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              All charter styles
            </Link>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#061625] px-3 py-2 text-[#EE9739]">
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <p className="text-xs font-semibold uppercase tracking-[0.16em]">{charter.tagline}</p>
            </div>
            <h1 className="max-w-5xl text-balance font-display text-5xl font-normal italic md:text-7xl">{charter.name}</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 md:text-lg">{charter.description}</p>
            {charter.slug === "crewed" ? (
              <>
                <ConciergeTrigger className={heroAction + " focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]"}>
                  Find Yachts for My Trip <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                </ConciergeTrigger>
                <p className="mt-2 text-sm font-medium text-white/90">Free yacht recommendations · No obligation</p>
              </>
            ) : (
              <Link href="#enquire" className={heroAction}>
                Plan my charter <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            )}
          </div>
        </section>

        {charter.slug === "crewed" ? (
          <CrewedConciergeBar headline={content.headline} introduction={content.introduction} />
        ) : (
          <section className="bg-[#f8f7f4] py-14 md:py-20">
            <div className="container mx-auto grid gap-10 px-5 md:px-8 lg:grid-cols-2 lg:gap-20">
              <div>
                <h2 className="max-w-xl text-balance font-display text-3xl font-normal italic md:text-5xl">{content.headline}</h2>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#3f4b55] md:text-lg">{content.introduction}</p>
                {content.related && (
                  <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                    {content.related.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} className="inline-flex items-center gap-2 py-2 text-sm font-semibold underline underline-offset-4 hover:text-[#061625]">
                          {link.label} <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <ul className="divide-y divide-[#061625]/15 border-y border-[#061625]/15">
                {content.highlights.map((highlight) => (
                  <li key={highlight.title} className="py-5">
                    <h3 className="font-display text-xl italic">{highlight.title}</h3>
                    <p className="mt-1 leading-relaxed text-[#3f4b55]">{highlight.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {charter.slug === "crewed" && <CrewedSpecialOffers />}
        {(charter.slug === "luxury" || charter.slug === "crewed") && (
          <FeaturedYachtSelection style={charter.slug} />
        )}

        <section className="py-14 md:py-20">
          <div className="container mx-auto grid gap-12 px-5 md:px-8 lg:grid-cols-2 lg:gap-20">
            <div>
              <h2 className="mb-5 font-display text-3xl font-normal italic md:text-4xl">Where to go</h2>
              <ul className="space-y-3">
                {content.destinations.map((destination) => (
                  <li key={destination.slug}>
                    <Link
                      href={`/destinations/${destination.slug}`}
                      className="group flex items-start gap-3 rounded-xl border border-[#061625]/15 p-4 transition-colors hover:bg-[#f8f7f4]"
                    >
                      <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#061625]" />
                      <span className="flex-1">
                        <span className="block font-semibold">{destination.name}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-[#3f4b55]">{destination.description}</span>
                      </span>
                      <ArrowRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="mb-5 font-display text-3xl font-normal italic md:text-4xl">Frequently asked questions</h2>
              <div className="divide-y divide-[#061625]/15 border-y border-[#061625]/15">
                {content.faqs.map((faq) => (
                  <details key={faq.question} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <ChevronDown aria-hidden="true" className="size-5 shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="pb-5 leading-relaxed text-[#3f4b55]">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="enquire" className="scroll-mt-20 bg-[#061625] py-14 text-white md:py-20">
          <div className="container mx-auto flex flex-col gap-6 px-5 md:px-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-normal italic md:text-4xl">Let’s plan your charter</h2>
              <p className="mt-3 leading-relaxed text-white/80">{content.enquiry}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={proposal}
                className="inline-flex items-center gap-2 rounded-full bg-[#EE9739] px-5 py-3 font-semibold text-[#061625] transition-colors hover:bg-[#EA6F33]"
              >
                Request a yacht proposal <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <a
                href={email}
                className="inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-3 font-semibold transition-colors hover:bg-white/10"
              >
                <Mail aria-hidden="true" className="size-4" /> Email bookings
              </a>
              <a
                href="tel:+1-786-520-1558"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-3 font-semibold transition-colors hover:bg-white/10"
              >
                <Phone aria-hidden="true" className="size-4" /> Call the team
              </a>
            </div>
          </div>
        </section>

        <RelatedCharterLinks path={charterStyleHref(charter.slug)} className="container mx-auto px-5 py-10 md:px-8" />

        <nav aria-label="Other charter styles" className="bg-[#f8f7f4] py-10">
          <div className="container mx-auto px-5 md:px-8">
            <h2 className="mb-4 font-display text-2xl font-normal italic">Explore other charter styles</h2>
            <ul className="grid gap-3 md:grid-cols-3">
              {charterStyles.filter((style) => style.slug !== charter.slug).map((style) => (
                <li key={style.slug}>
                  <Link
                    href={charterStyleHref(style.slug)}
                    className="group flex items-center justify-between gap-3 rounded-lg border border-[#061625]/15 bg-white px-4 py-3 font-semibold hover:border-[#061625]/50"
                  >
                    {style.name} <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </article>
      <Footer />
    </>
  );

  return charter.slug === "crewed" ? <CharterConcierge crewed>{pageContent}</CharterConcierge> : pageContent;
}
