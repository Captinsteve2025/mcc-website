"use client";

import { ArrowRight, CalendarDays, Users, Wallet } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CharterConcierge, ConciergeTrigger } from "@/components/concierge/CharterConcierge";
import { action } from "@/components/concierge/Panel";
import styles from "./crewed-concierge-bar.module.css";

const searchDetails = [
  { icon: CalendarDays, title: "Travel dates", detail: "Start with the dates you’d like to sail." },
  { icon: Users, title: "Guest count", detail: "Find yachts with room for everyone." },
  { icon: Wallet, title: "Charter budget", detail: "Narrow the fleet to your price range." },
];

export function CrewedConciergeBar() {
  const labelRef = useRef<HTMLParagraphElement>(null);
  const [hasEnteredView, setHasEnteredView] = useState(false);

  useEffect(() => {
    if (!labelRef.current || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.5) return;
      setHasEnteredView(true);
      observer.disconnect();
    }, { threshold: 0.5 });

    observer.observe(labelRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-labelledby="crewed-charter-planning" className="bg-primary py-10 text-white md:py-14">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="text-center">
          <p ref={labelRef} className="mx-auto flex w-fit items-center gap-2 text-sm font-semibold text-[#EE9739]">
            <span className={styles.indicator} data-pulse={hasEnteredView ? "true" : undefined} aria-hidden="true" />
            Yacht Concierge
          </p>
          <h2 id="crewed-charter-planning" className="mt-2 text-balance font-display text-2xl italic sm:text-4xl">Which crewed yachts fit your trip?</h2>
        </div>
        <ul aria-label="How yacht matching works" className="mx-auto mt-6 grid max-w-6xl gap-3 md:mt-8 md:grid-cols-3 md:gap-4">
          {searchDetails.map(({ icon: Icon, title, detail }) => (
            <li key={title} className="flex items-start gap-3 rounded-xl border border-white/15 bg-white/5 p-4 md:p-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#EE9739]/15 text-[#EE9739]">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold text-white">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/80">{detail}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-7 flex justify-center md:mt-8">
          <CharterConcierge crewed>
            <ConciergeTrigger className={action + " min-h-12 w-full max-w-xs gap-2 px-6 text-base sm:w-auto"}>
              Find My Yacht Matches <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </ConciergeTrigger>
          </CharterConcierge>
        </div>
      </div>
    </section>
  );
}
