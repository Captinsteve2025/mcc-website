import type { Metadata } from "next";
import { ArrowDown, ArrowRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { FAQSchema } from "@/components/StructuredData";
import { Button } from "@/components/ui/button";
import { proposalPath } from "@/lib/charter-enquiry-fields";
import { faqTopics } from "./content";

const title = "Yacht Charter FAQ | My Caribbean Charters";
const description =
  "Find answers to common Caribbean yacht charter questions about crewed, bareboat and cabin charters, costs, inclusions, family travel and booking.";
const canonical = "https://www.mycaribbeancharters.com/faq/";
const heroImage = "/images/crewed-charter-catamaran.webp";
const heroAlt = "Overhead view of a crewed sailing catamaran on turquoise Caribbean water";
const socialImage = new URL(heroImage, canonical).href;
const proposalHref = `${proposalPath}?origin=%2Ffaq%2F#enquire`;
const heading = "font-display text-3xl font-normal italic md:text-4xl";
const darkFocus = "focus-visible:ring-offset-[#061625]";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "My Caribbean Charters",
    title,
    description,
    url: canonical,
    images: [{ url: socialImage, width: 1200, height: 675, alt: heroAlt }],
  },
  twitter: { card: "summary_large_image", title, description, images: [{ url: socialImage, alt: heroAlt }] },
};

export default function YachtCharterFaqPage() {
  return (
    <>
      <Header />
      <FAQSchema items={faqTopics.flatMap(({ answers }) => answers)} />
      <article className="text-[#061625]">
        <section className="relative isolate flex min-h-[30rem] items-end overflow-hidden bg-[#061625] text-white">
          <Image
            src={heroImage}
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-[58%_center]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-r from-[#061625] via-[#061625]/90 to-[#061625]/30"
          />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-[#061625]/85 to-transparent" />
          <div className="mx-auto w-full max-w-7xl px-5 pb-12 pt-32 sm:px-8 sm:pb-16 lg:px-12">
            <h1 className="font-display text-4xl font-normal italic sm:text-5xl lg:text-6xl">Yacht Charter FAQs</h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/90 sm:text-lg">
              Compare crewed, bareboat and cabin charters. Find out what to ask about inclusions, costs and life aboard before booking your Caribbean trip.
            </p>
            <Button asChild size="lg" className={`mt-7 rounded-full px-6 text-[#061625] ${darkFocus}`}>
              <a href="#charter-faq-topics">Explore the FAQs <ArrowDown aria-hidden="true" /></a>
            </Button>
          </div>
        </section>

        <div className="bg-[#F8F7F4]">
          <div className="mx-auto grid max-w-7xl gap-9 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] lg:gap-14 lg:px-12 lg:py-16">
            <nav id="charter-faq-topics" aria-label="FAQ topics" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
              <p className="mb-3 text-sm font-semibold">Jump to a topic</p>
              <ul className="flex flex-wrap gap-2 lg:flex-col">
                {faqTopics.map(({ id, title }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-[#061625]/15 bg-white px-4 py-2 text-sm font-medium hover:border-[#061625] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#061625] lg:w-full"
                    >
                      {title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="min-w-0 space-y-10 sm:space-y-12">
              {faqTopics.map(({ id, title, answers }) => (
                <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
                  <h2 id={`${id}-title`} className={`mb-4 ${heading}`}>{title}</h2>
                  <div className="divide-y divide-[#061625]/10 rounded-xl border border-[#061625]/10 bg-white px-4 sm:px-6">
                    {answers.map(({ question, answer, link }) => (
                      <details key={question} className="group">
                        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-4 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#061625] [&::-webkit-details-marker]:hidden">
                          <span>{question}</span>
                          <ChevronDown aria-hidden="true" className="size-5 shrink-0 group-open:rotate-180 motion-safe:transition-transform" />
                        </summary>
                        <div className="space-y-3 pb-5 text-base leading-relaxed text-[#061625]/80 sm:pr-8">
                          <p>{answer}</p>
                          {link && (
                            <a href={link.href} className="inline-block py-1 font-semibold text-[#061625] underline underline-offset-4 hover:decoration-[#D85F2D]">
                              {link.label}
                            </a>
                          )}
                        </div>
                      </details>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>

        <section aria-labelledby="faq-enquiry-title" className="bg-[#061625] text-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-12 sm:px-8 sm:py-16 lg:flex-row lg:items-center lg:justify-between lg:px-12">
            <div className="max-w-xl">
              <h2 id="faq-enquiry-title" className={heading}>Ask us about your plans</h2>
              <p className="mt-3 leading-relaxed text-white/85">
                Share your dates, where you’d like to sail and who’s travelling. We’ll help you find a charter that fits your group.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className={`rounded-full px-5 text-[#061625] ${darkFocus}`}>
                <a href={proposalHref}>Request a yacht proposal <ArrowRight aria-hidden="true" /></a>
              </Button>
              <Button asChild size="lg" variant="outline" className={`rounded-full border-white/55 px-5 text-white hover:bg-white/10 ${darkFocus}`}>
                <Link href="/charter-yachts">Browse charter yachts</Link>
              </Button>
            </div>
          </div>
        </section>
      </article>
      <Footer />
    </>
  );
}
