"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Images, X } from "lucide-react";
import { useRef, useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import type { FeaturedStay } from "../featured-stays";

type Photo = FeaturedStay["photos"][number];

export function StayGallery({ name, photos, villa }: { name: string; photos: readonly Photo[]; villa: boolean }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const opener = useRef<HTMLButtonElement | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const selected = photos[index];

  function show(event: MouseEvent<HTMLButtonElement>, index: number) {
    opener.current = event.currentTarget;
    setIndex(index);
    setOpen(true);
  }

  function move(delta: number) {
    setIndex(current => (current + delta + photos.length) % photos.length);
  }

  const labels = villa ? ["Exterior", "Outdoor & Living Spaces", "Bedrooms"] : ["Aerial & Exterior", "Flybridge & Outdoor Lounge", "Salon & Guest Cabins"];

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <section id="photos" aria-labelledby="stay-gallery-title" className="scroll-mt-28">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 id="stay-gallery-title" className="font-display text-3xl font-normal italic md:text-4xl">Photo Gallery</h2>
          <Button type="button" variant="outline" className="min-h-11 rounded-full" onClick={event => show(event, 0)} aria-haspopup="dialog">
            <Images aria-hidden="true" /> View All Photos
          </Button>
        </div>
        <div className="grid grid-cols-2 grid-rows-[11rem_8rem] gap-2 md:grid-cols-[1.5fr_1fr_1fr] md:grid-rows-[clamp(13rem,22vw,18rem)] md:gap-3">
          {photos.slice(0, 3).map((photo, i) => (
            <button key={photo.src} type="button" onClick={event => show(event, i)} aria-haspopup="dialog" aria-label={`View ${photo.label.toLowerCase()} photos`} className="group relative overflow-hidden rounded-2xl bg-[#061625] text-start text-white first:col-span-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D85F2D] md:first:col-span-1">
              <Image src={photo.src} alt={photo.alt} fill sizes={i === 0 ? "(min-width: 1152px) 475px, (min-width: 768px) 42vw, 100vw" : "(min-width: 1152px) 308px, (min-width: 768px) 28vw, 50vw"} className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061625] to-transparent px-3 pb-3 pt-8 text-xs font-semibold sm:px-4 sm:text-sm">{labels[i]}</span>
            </button>
          ))}
        </div>
      </section>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-[#061625]/85" />
        <Dialog.Content
          className="fixed inset-3 z-[61] mx-auto flex max-w-6xl flex-col rounded-2xl border border-white/25 bg-[#061625] p-3 text-white shadow-xl sm:inset-6 sm:p-5"
          onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus({ preventScroll: true }); }}
          onKeyDown={event => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              move(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}
        >
          <div className="flex shrink-0 items-center justify-between gap-3 pb-3">
            <Dialog.Title className="font-display text-xl italic sm:text-3xl">{name} Photos</Dialog.Title>
            <Dialog.Description className="sr-only">Browse the gallery with the arrow controls or by swiping.</Dialog.Description>
            <Dialog.Close asChild>
              <Button type="button" variant="outline" size="icon" className="size-11 rounded-full border-white/60 bg-white/10 text-white hover:bg-white/25" aria-label="Close gallery"><X aria-hidden="true" /></Button>
            </Dialog.Close>
          </div>
          <div
            className="relative min-h-0 flex-1 touch-pan-y overflow-hidden rounded-xl"
            onPointerDown={event => {
              if (event.pointerType === "touch") swipeStart.current = { x: event.clientX, y: event.clientY };
            }}
            onPointerUp={event => {
              const start = swipeStart.current;
              if (!start) return;
              const dx = event.clientX - start.x;
              const dy = event.clientY - start.y;
              if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
              swipeStart.current = null;
            }}
            onPointerCancel={() => { swipeStart.current = null; }}
          >
            <Image src={selected.src} alt={selected.alt} fill sizes="(min-width: 1152px) 1100px, 100vw" className="pointer-events-none object-contain" />
          </div>
          <div className="flex shrink-0 items-center justify-between gap-3 pt-3">
            <Button type="button" variant="outline" size="icon" className="size-11 rounded-full border-white/60 bg-white/10 text-white hover:bg-white/25" aria-label="Previous photo" onClick={() => move(-1)}><ArrowLeft aria-hidden="true" /></Button>
            <p className="text-center text-sm leading-snug" aria-live="polite">{selected.label} · {index + 1} of {photos.length}</p>
            <Button type="button" variant="outline" size="icon" className="size-11 rounded-full border-white/60 bg-white/10 text-white hover:bg-white/25" aria-label="Next photo" onClick={() => move(1)}><ArrowRight aria-hidden="true" /></Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
