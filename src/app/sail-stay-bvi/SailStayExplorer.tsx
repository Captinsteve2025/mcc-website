"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { itinerary, sailHighlights } from "./content";
import styles from "./sail-stay.module.css";

const pillClass = "min-h-11 shrink-0 rounded-full border border-[#061625]/20 px-4 py-2 text-sm font-semibold transition-colors hover:border-[#D85F2D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D85F2D] aria-pressed:border-[#061625] aria-pressed:bg-[#061625] aria-pressed:text-white";
const railClass = "flex items-center gap-2 overflow-x-auto px-1 pb-3 pt-1";
const imageSizes = "(min-width: 1200px) 600px, (min-width: 768px) 52vw, 100vw";
const cardClass = "grid overflow-hidden rounded-2xl border border-[#061625]/10 bg-white shadow-sm md:grid-cols-[1.07fr_1fr]";

export function SailHighlights() {
  const [active, setActive] = useState(0);
  const highlight = sailHighlights[active];

  return (
    <>
      <div className={railClass} role="group" aria-label="Sailing destinations">
        {sailHighlights.map(({ name }, index) => (
          <button key={name} type="button" className={pillClass} aria-pressed={active === index} onClick={() => setActive(index)}>
            {name}
          </button>
        ))}
      </div>
      <article className={cardClass} aria-live="polite">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#F8F7F4] md:aspect-auto md:min-h-80">
          <Image key={highlight.image} src={highlight.image} alt={highlight.alt} fill sizes={imageSizes} className={`object-cover ${styles.photoReveal}`} />
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
          <p className={styles.eyebrow}>{highlight.category}</p>
          <h4 className="mt-3 font-display text-3xl font-normal italic lg:text-4xl">{highlight.name}</h4>
          <p className="mt-4 leading-relaxed text-[#061625]/80">{highlight.description}</p>
        </div>
      </article>
    </>
  );
}

export function SailStayItinerary() {
  const [active, setActive] = useState(0);
  const day = itinerary[active];
  const dayNumber = active + 1;
  const atSea = day.phase === "sea";

  function selectDay(index: number) {
    setActive(index);
    // Keep the selected day visible without moving the page or stealing focus.
    const rail = document.getElementById("sail-stay-days");
    const pill = document.getElementById(`sail-stay-day-${index + 1}`);
    if (!rail || !pill) return;
    const railBounds = rail.getBoundingClientRect();
    const pillBounds = pill.getBoundingClientRect();
    if (pillBounds.left < railBounds.left || pillBounds.right > railBounds.right) {
      rail.scrollLeft += pillBounds.left - railBounds.left - 4;
    }
  }

  return (
    <>
      <div id="sail-stay-days" className={`${railClass} ${styles.dayRail}`} role="group" aria-label="Itinerary days">
        {(["sea", "ashore"] as const).map(phase => (
          <div key={phase} role="group" aria-label={phase === "sea" ? "At Sea (Yacht)" : "Ashore (Villa)"} className="flex shrink-0 items-center gap-2 last:ml-1 last:border-l last:border-[#061625]/20 last:pl-3">
            <span aria-hidden="true" className={`${styles.eyebrow} px-1`}>{phase === "sea" ? "At Sea" : "Ashore"}</span>
            {itinerary.map(({ shortName, phase: dayPhase }, index) => dayPhase === phase && (
              <button key={shortName} id={`sail-stay-day-${index + 1}`} type="button" className={pillClass} aria-pressed={active === index} onClick={() => selectDay(index)}>
                Day {index + 1} · {shortName}
              </button>
            ))}
          </div>
        ))}
      </div>
      <article className={cardClass} aria-labelledby="sail-stay-current-day">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#F8F7F4] md:aspect-auto">
          <Image key={day.image} src={day.image} alt={day.alt} fill sizes={imageSizes} className={`object-cover ${styles.photoReveal}`} />
        </div>
        <div className="flex flex-col p-6 sm:p-8 lg:p-10">
          <div aria-live="polite" aria-atomic="true">
            <p className={`${styles.eyebrow} inline-block rounded-full px-3 py-1.5 ${atSea ? "bg-[#061625] text-white" : "bg-[#EE9739] text-[#061625]"}`}>
              {atSea ? "At Sea · Yacht Portion" : "Ashore · Villa Portion"}
            </p>
            <h3 id="sail-stay-current-day" className="mt-4 font-display text-3xl font-normal italic">Day {dayNumber} — {day.name}</h3>
            <p className="mt-4 leading-relaxed text-[#061625]/80">{day.description}</p>
          </div>
          <ul aria-label="Day highlights" className="mt-5 flex flex-wrap gap-2">
            {day.highlights.map(highlight => (
              <li key={highlight} className="rounded-full bg-[#F8F7F4] px-3 py-1.5 text-xs font-medium">{highlight}</li>
            ))}
          </ul>
          <div className="mt-auto flex justify-between gap-2 pt-6">
            <Button type="button" variant="outline" className="rounded-full" disabled={active === 0} onClick={() => selectDay(active - 1)}>
              <ArrowLeft aria-hidden="true" /> {active === 0 ? "Previous" : `Day ${dayNumber - 1}`}
            </Button>
            <Button type="button" variant="outline" className="rounded-full" disabled={active === itinerary.length - 1} onClick={() => selectDay(active + 1)}>
              {active === itinerary.length - 1 ? "Next" : `Day ${dayNumber + 1}`} <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      </article>
    </>
  );
}
