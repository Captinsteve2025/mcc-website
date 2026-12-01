"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { FeaturedStay } from "./featured-stays";
import styles from "./sail-stay.module.css";

const arrowButton = "size-10 rounded-full";

export function FeaturedStayCard({ item }: { item: FeaturedStay }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const leavingDrawer = useRef(false);
  const photo = item.photos[current];
  const villa = item.kind === "villa";

  function changeOpen(next: boolean) {
    if (next) {
      leavingDrawer.current = false;
      setCurrent(0);
    }
    setOpen(next);
  }

  function closeToNavigate() {
    leavingDrawer.current = true;
    setOpen(false);
  }

  function goToPhoto(index: number) {
    const rail = track.current;
    if (!rail) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollTo({ left: rail.clientWidth * index, behavior: reducedMotion ? "instant" : "smooth" });
  }

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Card className="overflow-hidden rounded-2xl border-[#061625]/10 bg-white text-[#061625]">
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image src={item.photos[0].src} alt="" fill sizes="(min-width: 1200px) 360px, (min-width: 640px) 32vw, 100vw" className="object-cover" />
        </div>
        <div className="flex min-h-20 flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3">
          <h3 className="font-display text-xl font-normal italic">{item.name}</h3>
          <Dialog.Trigger asChild>
            <Button type="button" variant="outline" className="min-h-11 rounded-full px-3" aria-label={`View Details for ${item.name}`}>
              View Details <ArrowRight aria-hidden="true" />
            </Button>
          </Dialog.Trigger>
        </div>
      </Card>
      <noscript><a href={`/sail-stay-bvi/${item.id}`}>View full details for {item.name}</a></noscript>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.stayScrim} />
        <Dialog.Content
          className={styles.stayDrawer}
          onCloseAutoFocus={event => {
            if (leavingDrawer.current) event.preventDefault();
          }}
        >
          <header className="relative shrink-0 border-b border-[#061625]/10 px-5 py-4 pr-16 sm:px-6 sm:pr-16">
            <p className={styles.eyebrow}>{villa ? "BVI Villa" : "BVI Yacht"}</p>
            <Dialog.Title className="mt-1 font-display text-3xl font-normal italic">{item.name}</Dialog.Title>
            <Dialog.Close asChild>
              <Button type="button" variant="outline" size="icon" className="absolute right-4 top-4 size-11 rounded-full" aria-label="Close details">
                <X aria-hidden="true" />
              </Button>
            </Dialog.Close>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
            <section aria-label={`${item.name} photo gallery`}>
              <ul
                ref={track}
                className={`${styles.stayGallery} flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-xl bg-[#061625]`}
                onScroll={event => {
                  const rail = event.currentTarget;
                  setCurrent(Math.min(item.photos.length - 1, Math.max(0, Math.round(rail.scrollLeft / rail.clientWidth))));
                }}
              >
                {item.photos.map(({ src, alt }, index) => (
                  <li key={src} className="relative aspect-[4/3] w-full shrink-0 snap-start" aria-hidden={index !== current}>
                    <Image src={src} alt={alt} fill sizes="(min-width: 640px) 472px, calc(100vw - 40px)" className="object-cover" />
                  </li>
                ))}
              </ul>
              <div className="mt-2 grid grid-cols-[auto_1fr_auto] items-center gap-3">
                <Button type="button" variant="outline" size="icon" className={arrowButton} aria-label="Previous photo" disabled={current === 0} onClick={() => goToPhoto(current - 1)}>
                  <ArrowLeft aria-hidden="true" />
                </Button>
                <p className="text-center text-sm font-medium" aria-live="polite">{photo.label} · {current + 1} of {item.photos.length}</p>
                <Button type="button" variant="outline" size="icon" className={arrowButton} aria-label="Next photo" disabled={current === item.photos.length - 1} onClick={() => goToPhoto(current + 1)}>
                  <ArrowRight aria-hidden="true" />
                </Button>
              </div>
            </section>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="At a glance">
              {item.specs.map(spec => <li key={spec} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ring-[#061625]/15">{spec}</li>)}
            </ul>
            <Dialog.Description className="mt-5 leading-relaxed text-[#061625]/85">{item.description}</Dialog.Description>
            <h3 className="mt-5 font-display text-2xl font-normal italic">Sail &amp; Stay Fit</h3>
            <p className="mt-2 leading-relaxed text-[#061625]/85">{item.fit}</p>
          </div>
          <footer className={`${styles.stayFooter} flex shrink-0 flex-wrap items-center gap-2 border-t border-[#061625]/10 bg-white px-5 pt-4 sm:px-6`}>
            <Button asChild className="min-h-11 rounded-full px-4 text-[#061625]">
              <Link href={`/sail-stay-bvi/${item.id}`} onNavigate={closeToNavigate}>
                View Full {villa ? "Villa" : "Yacht"} Page <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="min-h-11 rounded-full px-4">
              <Link href={`/sail-stay-bvi?interest=${item.id}#lets-start-planning`} onNavigate={closeToNavigate}>
                Ask About Availability
              </Link>
            </Button>
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
