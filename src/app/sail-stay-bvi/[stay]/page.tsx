import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { StayGallery } from "./StayGallery";
import { WhiteBayFilm } from "./WhiteBayFilm";
import { getStayDetail, stays } from "./stay-detail-data";
import styles from "../sail-stay.module.css";

type Props = { params: Promise<{ stay: string }> };
const mcc = "https://www.mycaribbeancharters.com";
const container = "container mx-auto max-w-6xl px-4 sm:px-6";
const heading = "font-display text-3xl font-normal italic md:text-4xl";
const orange = "h-auto min-h-11 max-w-full whitespace-normal rounded-full px-5 py-2.5 text-[#061625]";

export function generateStaticParams() {
  return stays.map(item => ({ stay: item.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { stay } = await params;
  const detail = getStayDetail(stay);
  if (!detail) return {};
  const { item } = detail;
  const canonical = new URL(item.href, mcc);
  const title = `${item.name} | BVI Sail & Stay`;
  return {
    title,
    description: item.description,
    alternates: { canonical },
    openGraph: { title, description: item.description, url: canonical, siteName: "My Caribbean Charters", images: [new URL(item.photos[0].src, mcc)] },
  };
}

export default async function StayPage({ params }: Props) {
  const { stay } = await params;
  const detail = getStayDetail(stay);
  if (!detail) notFound();
  const { item, info, photos } = detail;
  const villa = item.kind === "villa";
  const enquiryHref = `/sail-stay-bvi?interest=${item.id}#lets-start-planning`;

  return (
    <div className="min-h-screen bg-white text-[#061625]">
      <Header />
      <section aria-labelledby="stay-title" className="relative isolate overflow-hidden bg-[#061625] text-white">
        <Image
          src={villa ? "/images/sail-stay/frenchmans.webp" : "/images/sail-stay/itinerary/white-bay.webp"}
          alt="" fill priority sizes="100vw"
          className={`-z-20 object-cover ${villa ? "object-[center_54%]" : "object-[center_58%]"}`}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061625] via-[#061625]/50 to-[#061625]/35" aria-hidden="true" />
        <div className={`${container} flex min-h-[28rem] flex-col justify-between pb-10 pt-24 md:min-h-[33rem] md:pb-14 md:pt-28`}>
          <nav aria-label="Sail and Stay navigation">
            <Link href="/sail-stay-bvi" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/60 bg-[#061625]/55 px-4 py-2 text-sm font-semibold transition-colors hover:bg-[#061625] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]">
              <ArrowLeft className="size-4 shrink-0" aria-hidden="true" /> Back to Sail &amp; Stay Overview
            </Link>
          </nav>
          <div className="pt-20">
            <p className={`${styles.eyebrow} text-[#EE9739]`}>{info.location}</p>
            <h1 id="stay-title" className="mt-2 font-display text-5xl font-normal italic sm:text-6xl lg:text-7xl">{item.name}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button asChild className={orange}><Link href={enquiryHref}>Ask About Availability <ArrowRight aria-hidden="true" /></Link></Button>
              {!villa && <WhiteBayFilm />}
            </div>
            {villa && <p className="mt-3 text-xs text-white/85">Pictured above is Frenchman’s Cay, Tortola.</p>}
          </div>
        </div>
      </section>

      <div className={`${container} space-y-12 py-10 md:space-y-16 md:py-14`}>
        <StayGallery name={item.name} photos={photos} villa={villa} />
        <section aria-labelledby="stay-overview-title" className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
          <div>
            <h2 id="stay-overview-title" className={heading}>About {item.name}</h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-[#061625]/85">{item.description}</p>
            <ul aria-label="At a glance" className="mt-5 flex flex-wrap gap-2">
              {item.specs.map(spec => <li key={spec} className="rounded-full bg-[#F8F7F4] px-3 py-1.5 text-sm font-semibold ring-1 ring-inset ring-[#061625]/15">{spec}</li>)}
            </ul>
          </div>
          <Card className="rounded-2xl border-[#061625]/10 bg-[#F8F7F4] text-[#061625]">
            <CardContent className="p-5 sm:p-6">
              <h3 className="text-sm font-semibold">{villa ? "Stay pricing" : "Charter pricing"}</h3>
              <p className="mt-2 font-display text-3xl italic">{info.rate} <span className="font-sans text-sm not-italic">{info.ratePeriod}</span></p>
              <p className="mt-3 leading-relaxed text-[#061625]/85">{info.rateNote}</p>
              <a href={info.termsHref || item.href} className="mt-3 inline-flex items-center gap-1 rounded text-sm font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-[#D85F2D]">
                Published rates and terms <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </CardContent>
          </Card>
        </section>

        {info.crew && (
          <section aria-labelledby="stay-crew-title">
            <h2 id="stay-crew-title" className={`mb-5 ${heading}`}>Meet the Crew</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {info.crew.map(member => (
                <li key={member.name}>
                  <Card className="h-full rounded-2xl border-[#061625]/10 bg-[#F8F7F4] text-[#061625]">
                    <CardContent className="p-5">
                      {member.photo && <Image src={member.photo} alt={member.photoAlt || ""} width={64} height={64} className="mb-4 size-16 rounded-full object-cover" />}
                      <CardTitle className="font-display text-xl font-normal italic">{member.name}</CardTitle>
                      <p className={`mt-2 ${styles.eyebrow}`}>{member.role}</p>
                      <p className="mt-3 text-sm leading-relaxed text-[#061625]/85">{member.bio}</p>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="stay-fit-title" className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#061625]/10 bg-[#F8F7F4] p-5 sm:p-7">
            <h2 className={heading}>{villa ? "Villa Details" : "Yacht Specifications"}</h2>
            <dl className="mt-4 divide-y divide-[#061625]/10">
              {info.facts.map(fact => (
                <div key={fact.label} className="grid gap-1 py-2.5 text-sm sm:grid-cols-[1fr_1.5fr] sm:gap-3">
                  <dt className="font-semibold">{fact.label}</dt>
                  <dd className="text-[#061625]/85">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-2xl bg-[#061625] p-5 text-white sm:p-7">
            <h2 id="stay-fit-title" className={heading}>How It Fits Sail &amp; Stay</h2>
            <p className="mt-4 leading-relaxed text-white/90">{item.fit}</p>
            <Button asChild className={`mt-5 ${orange}`}><Link href={enquiryHref}>Ask About Availability <ArrowRight aria-hidden="true" /></Link></Button>
          </div>
        </section>

        <nav aria-label="Compare more Sail and Stay options" className="border-t border-[#061625]/15 pt-6">
          <Button asChild variant="outline" className="h-auto min-h-11 max-w-full whitespace-normal rounded-full px-4 py-2 text-left">
            <Link href={`/sail-stay-bvi#${villa ? "featured-villas" : "featured-yachts"}`}>Browse More Sail &amp; Stay Yachts &amp; Villas <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </nav>
      </div>
      <Footer />
    </div>
  );
}
