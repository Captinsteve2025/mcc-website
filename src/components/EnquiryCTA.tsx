"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CharterEnquiryForm } from "@/components/CharterEnquiryForm";
import { charterAttribution } from "@/lib/charter-attribution";
import { proposalPath } from "@/lib/charter-enquiry-fields";

export function EnquiryCTA() {
  const [href, setHref] = useState(proposalPath);

  useEffect(() => {
    const context = charterAttribution();
    const params = new URLSearchParams({ ...context.utm_params, origin: context.originating_page });
    if (context.cruising_area) params.set("destination", context.cruising_area);
    setHref(`${proposalPath}?${params}`);
  }, []);

  return (
    <section id="enquire" className="scroll-mt-24 bg-[#061625] px-4 py-16 md:py-24">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center text-white">
          <h2 className="mb-4 font-display text-3xl font-normal italic md:text-4xl">Tell us about your ideal charter</h2>
          <p className="mx-auto max-w-xl text-lg text-white/80">Share your plans and our charter team will help you find the right yacht.</p>
          <Link href={href} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[#EE9739] underline underline-offset-4">
            Open the full proposal page
          </Link>
        </div>
        <CharterEnquiryForm />
      </div>
    </section>
  );
}
