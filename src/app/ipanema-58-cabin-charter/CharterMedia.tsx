"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

const assetDirectory = "/images/ipanema-cabin/";
const heroPoster = assetDirectory + "hero-poster.webp";

export function CharterBackdrop() {
  const video = useRef<HTMLVideoElement>(null);
  const [canLoad, setCanLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      setCanLoad(!preference.matches);
    }
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  function togglePlayback() {
    const element = video.current;
    if (!element) return;
    if (element.paused) void element.play().catch(() => setPlaying(false));
    else element.pause();
  }

  return (
    <>
      <Image src={heroPoster} alt="" fill priority sizes="100vw" className="object-cover" />
      {canLoad && !failed && (
        <video
          ref={video}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={heroPoster}
          src={assetDirectory + "tortola-hero.mp4"}
          aria-hidden="true"
          onPlaying={() => { setReady(true); setPlaying(true); }}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
          className={"absolute inset-0 size-full object-cover " + (ready ? "" : "opacity-0")}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#061625] via-[#061625]/55 to-[#061625]/40" />
      {canLoad && !failed && (
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={togglePlayback}
          aria-label={playing ? "Pause background video" : "Play background video"}
          className="absolute bottom-4 right-4 z-20 rounded-full border-white/50 bg-[#061625]/80 text-white hover:bg-[#061625] md:bottom-7 md:right-8"
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </Button>
      )}
    </>
  );
}

const photos = [
  { file: "at-anchor", label: "At anchor", alt: "A sailing catamaran anchored beside a sandy tropical beach" },
  { file: "deck", label: "Deck", alt: "Overhead view of the Ipanema 58 deck and bow trampolines" },
  { file: "cabin", label: "Private cabin", alt: "Double cabin with timber storage and a sea-view window" },
  { file: "guest-cabin", label: "Guest cabin", alt: "Double berth with fresh linens and bedside reading lights" },
  { file: "saloon", label: "Saloon", alt: "Panoramic windows across the saloon and galley" },
  { file: "cockpit-detail", label: "Cockpit", alt: "Covered cockpit with a dining table and lounge seating overlooking the beach" },
  { file: "table", label: "Table setting", alt: "Outdoor table set for a meal beside the water" },
  { file: "dining", label: "Dining aboard", alt: "Guests sharing a meal aboard a charter catamaran" },
];

export const pillClass = "min-h-11 rounded-full border border-[#061625]/20 px-4 py-2 text-sm font-semibold text-[#061625] transition-colors hover:bg-[#EE9739]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85F2D] focus-visible:ring-offset-2 aria-pressed:border-[#061625] aria-pressed:bg-[#061625] aria-pressed:text-white";

function CockpitWalkthrough() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-4 rounded-2xl border border-[#061625]/10 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button type="button" variant="outline" aria-expanded={open} aria-controls="cockpit-walkthrough" onClick={() => setOpen(!open)} className="rounded-full">
          {open ? "Close yacht walkthrough" : "Play yacht walkthrough"}
          {!open && <Play aria-hidden="true" />}
        </Button>
        <a href="https://www.youtube.com/watch?v=uN67fcT5uEo&t=28s" className="text-sm font-semibold underline underline-offset-4">Watch on YouTube</a>
      </div>
      <div id="cockpit-walkthrough" hidden={!open}>
        {open && <iframe
          className="mt-4 aspect-video w-full rounded-xl bg-[#061625]"
          title="Ipanema 58 yacht walkthrough"
          src="https://www.youtube-nocookie.com/embed/uN67fcT5uEo?start=28&autoplay=1"
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />}
      </div>
    </div>
  );
}

export function CharterGallery() {
  const [active, setActive] = useState(0);
  const photo = photos[active];

  function step(offset: number) {
    setActive(index => (index + offset + photos.length) % photos.length);
  }

  return (
    <div className="mt-8" role="group" aria-label="Charter photo gallery">
      <figure className="relative m-0 overflow-hidden rounded-3xl bg-[#061625]">
        <Image
          src={assetDirectory + photo.file + ".webp"}
          alt={photo.alt}
          width={1024}
          height={711}
          sizes="(min-width: 1152px) 1120px, calc(100vw - 32px)"
          className="aspect-[4/3] w-full object-cover sm:aspect-[2/1]"
        />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-[#061625]/90 to-transparent p-4 pt-12 text-white sm:p-6 sm:pt-16">
          <figcaption aria-live="polite" className="font-display text-xl italic sm:text-2xl">{photo.label}</figcaption>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="icon" aria-label="Previous photo" onClick={() => step(-1)} className="rounded-full border-white/60 bg-[#061625]/75 text-white hover:bg-[#061625]"><ChevronLeft aria-hidden="true" /></Button>
            <Button type="button" variant="outline" size="icon" aria-label="Next photo" onClick={() => step(1)} className="rounded-full border-white/60 bg-[#061625]/75 text-white hover:bg-[#061625]"><ChevronRight aria-hidden="true" /></Button>
          </div>
        </div>
      </figure>
      <div className="mt-4 flex flex-wrap justify-center gap-2" role="group" aria-label="Choose a photo">
        {photos.map((item, index) => (
          <button key={item.file} type="button" aria-pressed={active === index} onClick={() => setActive(index)} className={pillClass}>
            {item.label}
          </button>
        ))}
      </div>
      {photo.file === "cockpit-detail" && <CockpitWalkthrough />}
    </div>
  );
}
