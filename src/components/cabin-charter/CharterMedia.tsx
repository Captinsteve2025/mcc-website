"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

const assetDirectory = "/images/ipanema-cabin/";
const heroPoster = assetDirectory + "hero-poster.webp";

export function CharterBackdrop({
  poster = heroPoster,
  mobilePoster,
  videoSrc = assetDirectory + "tortola-hero.mp4",
  mobileVideoSrc,
  playMobileOnDemand = false,
}: { poster?: string; mobilePoster?: string; videoSrc?: string; mobileVideoSrc?: string; playMobileOnDemand?: boolean } = {}) {
  const video = useRef<HTMLVideoElement>(null);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [requested, setRequested] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      const source = mobileVideoSrc && !window.matchMedia("(min-width: 768px)").matches
        ? mobileVideoSrc
        : videoSrc;
      setSelectedSource(preference.matches ? null : source);
    }
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, [mobileVideoSrc, videoSrc]);

  // Keep the mobile poster visible until the visitor chooses playback.
  const waiting = playMobileOnDemand && selectedSource === mobileVideoSrc && !requested;
  function togglePlayback() {
    if (waiting) {
      setRequested(true);
      return;
    }
    const element = video.current;
    if (!element) return;
    if (element.paused) void element.play().catch(() => setPlaying(false));
    else element.pause();
  }

  return (
    <>
      {mobilePoster ? (
        <picture className="absolute inset-0">
          <source media="(width < 768px)" srcSet={mobilePoster} />
          <Image src={poster} alt="" fill sizes="100vw" loading="eager" fetchPriority="high" className="object-cover" />
        </picture>
      ) : (
        <Image src={poster} alt="" fill priority sizes="100vw" className="object-cover" />
      )}
      {selectedSource && !failed && !waiting && (
        <video
          ref={video}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={mobilePoster ? undefined : poster}
          src={selectedSource}
          aria-hidden="true"
          onPlaying={() => { setReady(true); setPlaying(true); }}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
          className={"absolute inset-0 size-full object-cover " + (ready ? "" : "opacity-0")}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#061625] via-[#061625]/55 to-[#061625]/40" />
      {selectedSource && !failed && (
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

type Walkthrough = {
  videoId: string;
  poster: string;
  start?: number;
};

export type GallerySlide = {
  label: string;
} & ({ src: string; alt: string; fit?: "contain"; credit?: string } | Walkthrough);

export const pillClass = "min-h-11 rounded-full border border-[#061625]/20 px-4 py-2 text-sm font-semibold text-[#061625] transition-colors hover:bg-[#EE9739]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85F2D] focus-visible:ring-offset-2 aria-pressed:border-[#061625] aria-pressed:bg-[#061625] aria-pressed:text-white";

const mediaFrame = "relative aspect-[4/3] w-full sm:aspect-[2/1]";

function WalkthroughSlide({ yachtName, videoId, poster, start }: Walkthrough & { yachtName: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    const params = start ? `start=${start}&autoplay=1` : "autoplay=1";
    return (
      <div className={mediaFrame}>
        <iframe
          ref={frame => { frame?.focus(); }}
          className="absolute inset-0 size-full"
          title={yachtName + " yacht walkthrough"}
          src={`https://www.youtube-nocookie.com/embed/${videoId}?${params}`}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <div className={mediaFrame + " grid place-items-center"}>
      <Image src={poster} alt="" fill sizes="(min-width: 1152px) 1120px, calc(100vw - 32px)" className="object-cover" />
      <div className="absolute inset-0 bg-[#061625]/40" />
      <Button type="button" size="lg" onClick={() => setPlaying(true)} className="relative rounded-full px-5 text-[#061625]">
        <Play aria-hidden="true" /> Play yacht walkthrough
      </Button>
    </div>
  );
}

export function CharterGallery({ slides, yachtName }: { slides: readonly [GallerySlide, ...GallerySlide[]]; yachtName: string }) {
  const [active, setActive] = useState(0);
  const slide = slides[active];
  const isWalkthrough = "videoId" in slide;
  const contain = !isWalkthrough && slide.fit === "contain";

  function step(offset: number) {
    setActive(index => (index + offset + slides.length) % slides.length);
  }

  return (
    <div className="mt-8" role="group" aria-label="Charter gallery">
      <figure className="relative m-0 overflow-hidden rounded-3xl bg-[#061625]">
        {isWalkthrough ? <WalkthroughSlide {...slide} yachtName={yachtName} /> : <Image
          src={slide.src}
          alt={slide.alt}
          width={1024}
          height={711}
          sizes="(min-width: 1152px) 1120px, calc(100vw - 32px)"
          className={"aspect-[4/3] w-full sm:aspect-[2/1] " + (contain ? "bg-white object-contain" : "object-cover")}
        />}
        <figcaption className={"flex items-end justify-between gap-3 p-4 text-white sm:p-6 " + (isWalkthrough || contain ? "" : "absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061625]/90 to-transparent pt-12 sm:pt-16")}>
          <div>
            <p aria-live="polite" className="font-display text-xl italic sm:text-2xl">{slide.label}</p>
            {isWalkthrough && <a href={`https://www.youtube.com/watch?v=${slide.videoId}${slide.start ? `&t=${slide.start}s` : ""}`} className="mt-1 inline-block text-sm underline underline-offset-4">Watch on YouTube</a>}
            {!isWalkthrough && slide.credit && <p className="mt-1 text-xs">{slide.credit}</p>}
            {contain && <a href={slide.src} className="mt-1 inline-block text-sm underline underline-offset-4">Open full deck plan</a>}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="icon" aria-label="Previous slide" onClick={() => step(-1)} className="rounded-full border-white/60 bg-[#061625]/75 text-white hover:bg-[#061625]"><ChevronLeft aria-hidden="true" /></Button>
            <Button type="button" variant="outline" size="icon" aria-label="Next slide" onClick={() => step(1)} className="rounded-full border-white/60 bg-[#061625]/75 text-white hover:bg-[#061625]"><ChevronRight aria-hidden="true" /></Button>
          </div>
        </figcaption>
      </figure>
      <div className="mt-4 flex flex-wrap justify-center gap-2" role="group" aria-label="Choose a slide">
        {slides.map((item, index) => (
          <button key={item.label} type="button" aria-pressed={active === index} onClick={() => setActive(index)} className={pillClass}>
            {"videoId" in item && <Play size={14} className="mr-1 inline-block" aria-hidden="true" />}
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
