"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CharterConcierge, ConciergeTrigger } from "@/components/concierge/CharterConcierge";
import { action } from "@/components/concierge/Panel";
import styles from "./crewed-concierge-bar.module.css";

export function CrewedConciergeBar() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEnteredView, setHasEnteredView] = useState(false);

  useEffect(() => {
    if (!sectionRef.current || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.5) return;
      setHasEnteredView(true);
      observer.disconnect();
    }, { threshold: 0.5 });

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} aria-labelledby="crewed-charter-planning" className="bg-primary py-9 text-white md:py-12">
      <div className="container mx-auto flex flex-col items-center justify-center gap-5 px-5 lg:flex-row lg:gap-10">
        <div className="max-w-xl text-center lg:text-left">
          <p className="flex items-center justify-center gap-2 text-sm font-semibold text-[#EE9739] lg:justify-start">
            <span className={styles.indicator} data-pulse={hasEnteredView ? "true" : undefined} aria-hidden="true" />
            Yacht Concierge
          </p>
          <h2 id="crewed-charter-planning" className="mt-2 font-display text-2xl italic sm:text-3xl">Which crewed yachts fit your trip?</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/80">
            Tell us your dates, guest count, and budget to narrow the fleet to yachts that fit.
          </p>
        </div>
        <CharterConcierge>
          <ConciergeTrigger className={action + " min-h-12 gap-2 px-6 text-base"}>
            Find My Yacht Matches <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </ConciergeTrigger>
        </CharterConcierge>
      </div>
    </section>
  );
}
