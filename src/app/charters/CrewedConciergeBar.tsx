"use client";

import { ArrowRight } from "lucide-react";
import { CharterConcierge, ConciergeTrigger } from "@/components/concierge/CharterConcierge";
import { action } from "@/components/concierge/Panel";

export function CrewedConciergeBar({ headline, introduction }: { headline: string; introduction: string }) {
  return (
    <section aria-labelledby="crewed-charter-planning" className="bg-[#F8F7F4] py-12 text-[#061625] md:py-16">
      <div className="container mx-auto flex flex-col items-start gap-6 px-5 md:flex-row md:items-center md:justify-between md:gap-10 md:px-8">
        <div className="max-w-3xl">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em]">
            <span aria-hidden="true" className="h-px w-6 bg-[#EE9739]" />
            Free concierge Q&amp;A
          </p>
          <h2 id="crewed-charter-planning" className="mt-3 text-balance font-display text-3xl font-normal italic md:text-5xl">
            {headline}
          </h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-[#3f4b55] md:text-lg">{introduction}</p>
        </div>
        <CharterConcierge crewed>
          <ConciergeTrigger className={action + " min-h-12 shrink-0 gap-3 px-6 text-base"}>
            Ask the Concierge <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </ConciergeTrigger>
        </CharterConcierge>
      </div>
    </section>
  );
}
