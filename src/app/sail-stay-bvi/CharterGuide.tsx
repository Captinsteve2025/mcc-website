import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import styles from "./sail-stay.module.css";

export type Guide = {
  slug: string;
  title: string;
  description: string;
  heading: string;
  image: string;
  intro: string;
  sections: { title: string; entries: { title: string; copy: string; link?: { text: string; href: string } }[] }[];
  related: { text: string; href: string };
};

const mcc = "https://www.mycaribbeancharters.com";

export function guideMetadata(guide: Guide): Metadata {
  const url = `${mcc}/${guide.slug}/`;
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: url },
    openGraph: { title: guide.title, description: guide.description, url, type: "article", siteName: "My Caribbean Charters" },
  };
}

export function CharterGuide({ guide }: { guide: Guide }) {
  return (
    <>
      <Header />
      <article className="bg-white text-[#061625]">
        <section className="relative isolate flex min-h-[480px] items-end overflow-hidden bg-[#061625] text-white">
          <Image src={guide.image} alt="" fill priority sizes="100vw" className="-z-20 object-cover object-center" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061625] via-[#061625]/65 to-[#061625]/35" aria-hidden="true" />
          <div className="container mx-auto max-w-6xl px-4 pb-12 pt-28 sm:px-6 md:pb-16">
            <Link href="/sail-stay-bvi#planning-guides" className={`${styles.eyebrow} inline-flex min-h-11 items-center gap-2 rounded-full border border-white/60 bg-[#061625]/50 px-4 hover:bg-[#061625] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]`}>
              <ArrowLeft className="size-4" aria-hidden="true" /> Sail + Stay
            </Link>
            <h1 className="mt-5 max-w-3xl font-display text-4xl font-normal italic md:text-5xl lg:text-6xl">{guide.heading}</h1>
            <p className="mt-4 max-w-2xl leading-relaxed text-white/95">{guide.intro}</p>
          </div>
        </section>

        <div className="container mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 md:py-16">
          {guide.sections.map(section => (
            <section key={section.title}>
              <h2 className="mb-4 font-display text-3xl font-normal italic md:text-4xl">{section.title}</h2>
              <div className="grid items-start gap-4 md:grid-cols-2">
                {section.entries.map(entry => (
                  <details className="group rounded-2xl border border-[#061625]/15 bg-[#F8F7F4] p-3 shadow-sm" key={entry.title}>
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-full bg-white px-4 py-2 text-sm font-semibold transition-colors hover:bg-[#EE9739]/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D85F2D] group-open:bg-[#061625] group-open:text-white [&::-webkit-details-marker]:hidden">
                      {entry.title} <Plus className="size-4 shrink-0 group-open:rotate-45" aria-hidden="true" />
                    </summary>
                    <p className="px-4 pb-2 pt-4 leading-relaxed text-[#061625]/85">{entry.copy}</p>
                    {entry.link && <a className="mx-4 mb-3 inline-flex items-center gap-1 rounded text-sm font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-[#D85F2D]" href={entry.link.href}>{entry.link.text} <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" /></a>}
                  </details>
                ))}
              </div>
            </section>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#061625]/10 bg-[#F8F7F4] p-5 sm:p-7">
            <Button asChild variant="outline" className="h-auto min-h-11 whitespace-normal rounded-full"><Link href={guide.related.href}>{guide.related.text} <ArrowRight aria-hidden="true" /></Link></Button>
            <Button asChild className="h-auto min-h-11 whitespace-normal rounded-full text-[#061625]"><Link href="/sail-stay-bvi#lets-start-planning">Design Your Sail & Stay Package <ArrowRight aria-hidden="true" /></Link></Button>
          </div>
        </div>
      </article>
      <Footer />
    </>
  );
}
