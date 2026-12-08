import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { MCC_BOOKINGS_EMAIL } from "@/lib/bookings-contact";
import { proposalPath } from "@/lib/charter-enquiry-fields";

const canonicalPath = "/contact-us/";
const canonical = `https://www.mycaribbeancharters.com${canonicalPath.slice(0, -1)}`;
const title = "Plan Your Caribbean Yacht Charter | My Caribbean Charters";
const description = "Speak with My Caribbean Charters about your ideal private yacht holiday. Get expert help choosing the right yacht, destination and charter experience.";
const enquiryHref = `${proposalPath}?origin=${encodeURIComponent(canonicalPath)}#enquire`;
const phones = [
  { label: "BVI office", number: "+1 284 342 3268", href: "tel:+12843423268" },
  { label: "Mobile", number: "+1 786 520 1558", href: "tel:+17865201558" },
  { label: "US phone", number: "+1 786 246 0809", href: "tel:+17862460809" },
];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, type: "website" },
};

export default function ContactUsPage() {
  return (
    <>
      <Header compact />
      <article className="bg-[#F8F7F4] text-[#061625]">
        <section className="relative isolate overflow-hidden bg-[#061625] text-white">
          <Image src="/images/caribbean-water-bg.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#061625]/80" />
          <div className="mx-auto max-w-6xl px-5 pb-14 pt-32 sm:px-6 md:pb-20 md:pt-40">
            <h1 className="font-display text-4xl font-normal italic sm:text-5xl lg:text-6xl">Contact Us</h1>
            <p className="mt-5 max-w-xl leading-relaxed text-white/90 sm:text-lg">
              Talk with our team in Tortola about finding a yacht, choosing an itinerary or planning your Caribbean charter.
            </p>
            <Button asChild className="mt-7 h-auto min-h-12 whitespace-normal rounded-full px-6 py-3 text-[#061625]">
              <Link href={enquiryHref}>Request a yacht proposal <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>
        </section>

        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-12 sm:px-6 md:grid-cols-2 md:py-16">
          <section className="min-w-0 rounded-2xl border border-[#061625]/15 bg-white p-6 sm:p-8">
            <Mail aria-hidden="true" className="mb-4 size-6" />
            <h2 className="font-display text-3xl italic">Email the bookings team</h2>
            <p className="my-4 leading-relaxed text-[#061625]/85">Tell us your preferred dates, destination and group size so we can suggest suitable options.</p>
            <a href={`mailto:${MCC_BOOKINGS_EMAIL}`} className="break-words font-semibold underline underline-offset-4">{MCC_BOOKINGS_EMAIL}</a>
          </section>

          <section className="min-w-0 rounded-2xl border border-[#061625]/15 bg-white p-6 sm:p-8">
            <Phone aria-hidden="true" className="mb-4 size-6" />
            <h2 className="font-display text-3xl italic">Call or message us</h2>
            <dl className="my-4 space-y-3">
              {phones.map(({ label, number, href }) => (
                <div key={href} className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                  <dt>{label}</dt>
                  <dd><a href={href} className="font-semibold underline underline-offset-4">{number}</a></dd>
                </div>
              ))}
            </dl>
            <a href="https://wa.me/message/432OVZHEU7HAJ1" className="font-semibold underline underline-offset-4">Message us on WhatsApp</a>
          </section>
        </div>
      </article>
      <Footer />
    </>
  );
}
