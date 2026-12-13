import type { Metadata } from "next";
import { canonicalUrl } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { proposalPath } from "@/lib/charter-enquiry-fields";

const canonicalPath = "/captain-only-yacht-charters-bvi/";
const canonical = canonicalUrl(canonicalPath);
const heading = "Captain-Only Yacht Charters in the BVI";
const title = "Captain-Only Yacht Charter BVI | Private Catamarans";
const description = "Explore captain-only yacht charters in the British Virgin Islands. See how meals, provisioning and extra costs work, then request a private yacht proposal.";
const photo = "/images/bvi-the-baths.webp";
const destination = "british-virgin-islands";
const catalogueHref = `/charter-yachts?destination=${destination}`;
const proposalQuery = new URLSearchParams({ destination, origin: canonicalPath });
const proposalHref = `${proposalPath}?${proposalQuery}#enquire`;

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
    images: [`https://www.mycaribbeancharters.com${photo}`],
  },
};

const costItems = [
  { title: "Food and drinks", description: "Budget for groceries and drinks on board, meals ashore, and the captain’s provisions when required by your agreement." },
  { title: "Transfers and yacht expenses", description: "Ask how transfers, fuel, and dockage or marina fees are handled. The charges depend on the yacht and itinerary." },
  { title: "Crew gratuity", description: "Review the proposal for any gratuity guidance so you can allow for it before you reserve." },
];

const options = [
  {
    name: "Fully crewed charters",
    description: "Consider a yacht with a captain and chef if you prefer to have onboard meals taken care of. Check the yacht’s terms for drinks and other inclusions.",
    href: "/charters/crewed",
    action: "Explore crewed charters",
  },
  {
    name: "Bareboat charters",
    description: "Consider bareboat if your group has a qualified skipper and wants to operate the yacht independently.",
    href: "/charters/bareboat",
    action: "Explore bareboat charters",
  },
];

const primaryAction = "inline-flex min-h-12 w-fit max-w-full items-center justify-center gap-2 rounded-full bg-[#EE9739] px-6 py-3 font-semibold text-[#061625] transition-colors hover:bg-[#EA6F33] active:bg-[#D85F2D]";
const textLink = "inline-flex min-h-11 w-fit items-center gap-2 py-2 font-semibold text-[#061625] underline decoration-[#061625]/40 underline-offset-4 hover:decoration-[#D85F2D]";
const container = "mx-auto max-w-6xl px-4 sm:px-6";
const sectionHeading = "font-display text-3xl font-normal italic text-[#061625] md:text-4xl";

export default function CaptainOnlyBviPage() {
  return (
    <>
      <Header compact />
      <article>
        <section className="relative isolate flex min-h-[30rem] items-end overflow-hidden bg-[#061625] pb-12 pt-32 text-white md:min-h-[35rem] md:pb-16">
          <Image src={photo} alt="" fill sizes="100vw" className="-z-20 object-cover" priority />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#061625]/95 via-[#061625]/80 to-[#061625]/40" aria-hidden="true" />
          <div className={`${container} w-full`}>
            <div className="max-w-2xl">
              <h1 className="text-balance font-display text-4xl font-normal italic md:text-5xl lg:text-6xl">{heading}</h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 md:text-lg">
                Explore the British Virgin Islands aboard a private yacht with a professional captain. Cook on board, dine ashore, or plan a mix of both.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={proposalHref} className={primaryAction}>
                  Request a Captain-Only Yacht Proposal <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                </Link>
                <Link href={catalogueHref} className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/60 bg-[#061625]/50 px-6 py-3 font-semibold text-white transition-colors hover:bg-[#061625]/90">
                  Browse BVI yachts
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#F8F7F4] py-14 md:py-20">
          <div className={`${container} grid gap-7 md:grid-cols-2 md:items-start lg:gap-16`}>
            <div>
              <h2 className={sectionHeading}>What is a captain-only yacht charter?</h2>
              <p className="mt-5 leading-relaxed text-[#061625]/80">
                Your captain operates the yacht and helps shape a sailing route around your group, the weather and local conditions. A dedicated chef is generally outside the charter package, so your group can provision the yacht, cook on board and choose when to eat ashore.
              </p>
            </div>
            <div className="rounded-2xl border border-[#061625]/15 bg-white p-6 md:p-8">
              <h3 className="font-display text-2xl italic text-[#061625]">Who it suits</h3>
              <p className="mt-3 leading-relaxed text-[#061625]/80">
                Families and friends who want an experienced skipper and are happy to plan their own meals. Check who handles provisioning and what your charter agreement includes before booking.
              </p>
            </div>
          </div>
        </section>

        <section className="py-14 md:py-20">
          <div className={container}>
            <h2 className={sectionHeading}>What to budget beyond the charter rate</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {costItems.map(({ title, description }) => (
                <li key={title} className="rounded-2xl border border-[#061625]/15 p-5 sm:p-6">
                  <h3 className="font-display text-xl italic text-[#061625]">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#061625]/80">{description}</p>
                </li>
              ))}
            </ul>
            <Link href="/bvi-yacht-charter-cost" className={`${textLink} mt-4`}>Read the BVI yacht charter cost guide <ArrowRight aria-hidden="true" className="size-4 shrink-0" /></Link>
          </div>
        </section>

        <section className="bg-[#F8F7F4] py-14 md:py-20">
          <div className={`${container} grid gap-8 md:grid-cols-2 lg:gap-16`}>
            <div>
              <h2 className={sectionHeading}>Captain-only yachts in the British Virgin Islands</h2>
              <p className="mt-5 leading-relaxed text-[#061625]/80">
                Sea Monkeys, a Fountaine Pajot Elba 45, is one captain-only example. Ask our team which yachts can be offered captain-only for your dates and what each agreement covers.
              </p>
              <ul className="mt-3 space-y-1">
                <li><Link href="/charter-yachts/6a947ca05e5fe48061ee4ea5" className={textLink}>View Sea Monkeys <ArrowRight aria-hidden="true" className="size-4 shrink-0" /></Link></li>
                <li><Link href="/destinations/british-virgin-islands" className={textLink}>Explore the British Virgin Islands <ArrowRight aria-hidden="true" className="size-4 shrink-0" /></Link></li>
              </ul>
            </div>
            <div>
              <h2 className={sectionHeading}>Compare charter styles</h2>
              <ul className="mt-4 divide-y divide-[#061625]/15">
                {options.map(({ name, description, href, action }) => (
                  <li key={href} className="py-4 first:pt-0 last:pb-0">
                    <h3 className="font-display text-xl italic text-[#061625]">{name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#061625]/80">{description}</p>
                    <Link href={href} className={textLink}>{action} <ArrowRight aria-hidden="true" className="size-4 shrink-0" /></Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="bg-[#061625] py-14 text-white md:py-20">
          <div className={container}>
            <h2 className="font-display text-3xl font-normal italic md:text-4xl">Plan your captain-only BVI charter</h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-white/85">
              Choose Captain-only charter on the proposal form and share your dates, guest count and budget. Our team can compare suitable yachts and help you work out what is included before you reserve.
            </p>
            <Link href={proposalHref} className={`${primaryAction} mt-6`}>Plan my captain-only charter <ArrowRight aria-hidden="true" className="size-4 shrink-0" /></Link>
          </div>
        </section>
      </article>
      <Footer />
    </>
  );
}
