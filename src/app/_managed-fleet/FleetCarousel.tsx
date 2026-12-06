"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FleetCarousel({ children, count }: { children: ReactNode; count: number }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    function update() {
      if (!list) return;
      setEdges({
        start: list.scrollLeft <= 1,
        end: list.scrollLeft + list.clientWidth >= list.scrollWidth - 1,
      });
    }

    const observer = new ResizeObserver(update);
    observer.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, []);

  function scroll(direction: number) {
    const list = listRef.current;
    const first = list?.firstElementChild;
    const second = first?.nextElementSibling;
    if (!list || !first || !second) return;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: direction * step, behavior: reducedMotion ? "instant" : "smooth" });
  }

  return (
    <>
      <ul
        id="featured-yacht-cards"
        ref={listRef}
        role="list"
        aria-label="Featured yachts"
        className={`grid grid-flow-col snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 pt-1 scroll-px-4 md:auto-cols-[calc((100%-1.5rem)/2)] md:gap-6 lg:auto-cols-fr lg:overflow-visible ${count > 1 ? "auto-cols-[85%]" : "auto-cols-[100%]"}`}
      >
        {children}
      </ul>
      {count > 1 && (
        <div className={`mt-3 flex justify-center gap-3 lg:hidden ${count === 2 ? "md:hidden" : ""}`}>
          <Button type="button" variant="outline" size="icon" className="h-11 w-11 rounded-full"
            aria-label="Previous yachts" aria-controls="featured-yacht-cards" disabled={edges.start} onClick={() => scroll(-1)}>
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button type="button" variant="outline" size="icon" className="h-11 w-11 rounded-full"
            aria-label="Next yachts" aria-controls="featured-yacht-cards" disabled={edges.end} onClick={() => scroll(1)}>
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}
    </>
  );
}
