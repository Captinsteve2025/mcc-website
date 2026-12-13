import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Anchor, ArrowRight, Check, ClipboardCheck, MessagesSquare, Ship } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { proposalPath } from "@/lib/charter-enquiry-fields";

const site = "https://www.mycaribbeancharters.com";
const canonicalPath = "/booking-process/";
const canonical = site + canonicalPath.slice(0, -1);
const title = "How to Book a Yacht Charter | My Caribbean Charters";
const description = "Learn how to book a Caribbean yacht charter, from requesting a proposal and comparing yachts to reviewing your agreement and getting ready to board.";
const heroImage = "/images/crewed-charter-catamaran.webp";
const enquiryHref = `${proposalPath}?${new URLSearchParams({ origin: canonicalPath })}#enquire`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: {
    url: canonical,
    title,
    description,
    siteName: "My Caribbean Charters",
    type: "website",
    images: [{ url: site + heroImage, alt: "A catamaran on the water" }],
  },
};

const steps = [
  {
    icon: MessagesSquare,
    title: "Tell us about your trip",
    copy: "Share your travel dates or a flexible window, guest count, preferred islands and approximate budget. If you’re undecided about the yacht or charter style, tell us what you’d like to do on the trip.",
  },
  {
    icon: Ship,
    title: "Compare yachts and quotes",
    copy: "Your broker builds a shortlist around your plans and explains what each quote includes. When you choose a yacht, we’ll check availability and ask about a temporary hold where the operator offers one.",
  },
  {
    icon: ClipboardCheck,
    title: "Review the agreement and confirm",
    copy: "Check the charter agreement and invoice for the deposit, payment deadlines, payment instructions and cancellation terms. Once the required paperwork and initial payment are in place, our team sends your booking confirmation.",
  },
];

const preparations = [
  "Confirm where and when to meet the yacht before finalising flights and transfers.",
  "Complete the guest or crew list and share provisioning preferences and dietary needs.",
  "If your operator asks for a sailing résumé, send it with your skipper’s qualifications for review.",
];

export default function BookingProcessPage() {
  return (
    <>
      <Header compact />
      <article className="bg-white text-[#061625]">
        <section className="relative isolate overflow-hidden bg-[#061625] text-white">
          <Image
            src={heroImage}
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-[center_55%]"
          />
          <div className="absolute inset-0 -z-10 bg-[#061625]/45" aria-hidden="true" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#061625] via-[#061625]/75 to-[#061625]/20" aria-hidden="true" />

          <div className="container mx-auto max-w-6xl px-5 pb-14 pt-32 sm:px-6 md:pb-20 md:pt-40">
            <div className="max-w-2xl">
              <h1 className="text-balance font-display text-4xl font-normal italic sm:text-5xl lg:text-6xl">
                How to Book a Yacht Charter
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/95 sm:text-lg">
                Find a yacht that suits your group, understand what the quote covers and know when your charter is confirmed.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild className="h-auto min-h-12 max-w-full whitespace-normal rounded-full px-6 py-3 text-[#061625]">
                  <Link href={enquiryHref}>Request a Yacht Proposal <ArrowRight aria-hidden="true" /></Link>
                </Button>
                <Button asChild variant="outline" className="h-auto min-h-12 rounded-full border border-white/70 bg-[#061625]/45 px-6 py-3 text-white hover:bg-white hover:text-[#061625]">
                  <Link href="/charter-yachts">Browse Charter Yachts</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="booking-steps" className="bg-[#F8F7F4] py-14 md:py-20">
          <div className="container mx-auto max-w-6xl px-5 sm:px-6">
            <h2 id="booking-steps" className="font-display text-3xl font-normal italic md:text-4xl">
              From Enquiry to Confirmation
            </h2>
            <ol className="mt-8 grid gap-4 lg:grid-cols-3 lg:gap-6">
              {steps.map(({ icon: Icon, title, copy }, index) => (
                <li key={title} className="rounded-2xl border border-[#061625]/15 bg-white p-5 shadow-sm sm:p-7">
                  <div className="flex items-center justify-between gap-4" aria-hidden="true">
                    <span className="inline-flex size-12 items-center justify-center rounded-full bg-[#061625] text-[#EE9739]">
                      <Icon className="size-5" />
                    </span>
                    <span className="font-display text-3xl italic text-[#061625]/70">{index + 1}</span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-normal italic">{title}</h3>
                  <p className="mt-3 leading-relaxed text-[#061625]/85">{copy}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 max-w-3xl rounded-xl border border-[#061625]/15 bg-white p-4 text-sm leading-relaxed text-[#061625]/85 sm:p-5">
              <strong className="text-[#061625]">Wait for written confirmation before committing to flights.</strong>{" "}
              A courtesy hold can expire, and the deposit, payment schedule and conditions depend on your charter agreement.
            </p>
          </div>
        </section>

        <div className="container mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-14">
          <section aria-labelledby="before-boarding">
            <h2 id="before-boarding" className="font-display text-3xl font-normal italic md:text-4xl">
              Before You Board
            </h2>
            <p className="mt-4 leading-relaxed text-[#061625]/85">
              After confirmation, we’ll send your welcome information and the forms your operator needs.
            </p>
            <ul className="mt-5 space-y-4">
              {preparations.map((item) => (
                <li key={item} className="flex items-start gap-3 leading-relaxed text-[#061625]/85">
                  <Check className="mt-1 size-5 shrink-0 text-[#061625]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="broker" className="rounded-2xl bg-[#061625] p-6 text-white sm:p-8">
            <Anchor className="mb-4 size-6 text-[#EE9739]" aria-hidden="true" />
            <h2 id="broker" className="font-display text-2xl font-normal italic sm:text-3xl">
              Why Use a Charter Broker?
            </h2>
            <p className="mt-4 leading-relaxed text-white/90">
              Our{" "}
              <Link href="/about-andrea-expert-caribbean-yacht-broker" className="font-semibold text-white underline decoration-[#EE9739] underline-offset-4">
                BVI-based team
              </Link>{" "}
              knows local crews and fleets. We use that experience to compare options for your group, explain what’s included and help coordinate with the operator as you get ready to sail.
            </p>
            <Button asChild className="mt-6 h-auto min-h-12 max-w-full whitespace-normal rounded-full px-5 py-3 text-[#061625]">
              <Link href={enquiryHref}>Start Your Charter Enquiry <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </section>
        </div>
      </article>
      <Footer />
    </>
  );
}
