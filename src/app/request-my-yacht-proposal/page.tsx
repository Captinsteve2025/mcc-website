import type { Metadata } from "next";
import Image from "next/image";
import { CharterEnquiryForm } from "@/components/CharterEnquiryForm";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { resolveEnquiryYacht } from "@/lib/enquiry-yacht";
import { isCruisingArea, proposalPath } from "@/lib/charter-enquiry-fields";

export const metadata: Metadata = {
  title: "Request a Yacht Proposal | My Caribbean Charters",
  description: "Tell our Caribbean charter team where you’d like to go, who’s travelling and what you have in mind. We’ll help you find the right yacht or cabin charter.",
  alternates: { canonical: "https://www.mycaribbeancharters.com" + proposalPath.slice(0, -1) },
};

export default async function RequestYachtProposal({ searchParams }: { searchParams: Promise<{ destination?: string | string[]; yacht?: string | string[] }> }) {
  const { destination, yacht } = await searchParams;
  const preferredYacht = await resolveEnquiryYacht(yacht);
  return (
    <>
      <Header />
      <section className="relative isolate overflow-hidden bg-[#061625] px-4 pb-16 pt-36 text-white sm:pt-44 md:pb-24">
        <Image src="/images/bvi-the-baths.webp" alt="" fill sizes="100vw" className="-z-20 object-cover object-center" priority />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#061625]/95 via-[#061625]/80 to-[#061625]/40" />
        <div className="mx-auto max-w-5xl">
          <div className="max-w-xl">
            <h1 className="font-display text-4xl font-normal italic sm:text-5xl lg:text-6xl">Request a yacht proposal</h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/90 sm:text-lg">
              From a private yacht to a cabin for two, we’ll help you find a Caribbean charter that fits your plans.
            </p>
          </div>
        </div>
      </section>
      <section id="enquire" aria-label="Request form" className="scroll-mt-24 bg-[#F8F7F4] px-4 py-9 sm:py-14 md:py-16">
        <div className="mx-auto max-w-5xl">
          <div className="max-w-3xl">
            <CharterEnquiryForm initialArea={isCruisingArea(destination) ? destination : undefined} initialYacht={preferredYacht ?? undefined} />
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
