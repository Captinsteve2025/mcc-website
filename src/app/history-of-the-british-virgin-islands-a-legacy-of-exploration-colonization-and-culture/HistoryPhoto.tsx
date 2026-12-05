"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Expand, X } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

type HistoryPhotoProps = {
  src: string;
  alt: string;
  title: string;
  sizes: string;
  credit?: ReactNode;
  className?: string;
  fit?: "cover" | "contain";
  frame?: "landscape" | "wide" | "portrait";
};

const frames = {
  landscape: "aspect-[4/3]",
  wide: "aspect-video",
  portrait: "aspect-[4/5]",
};

export function HistoryPhoto({ src, alt, title, sizes, credit, className, fit = "cover", frame = "landscape" }: HistoryPhotoProps) {
  return (
    <figure className={`min-w-0 overflow-hidden rounded-2xl border border-[#061625]/15 bg-white ${className ?? ""}`}>
      <Dialog.Root>
        <Dialog.Trigger asChild>
          <button
            type="button"
            aria-label={`Enlarge ${title}`}
            className={`group relative block w-full overflow-hidden bg-[#F8F7F4] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#D85F2D] ${frames[frame]}`}
          >
            <Image src={src} alt={alt} fill sizes={sizes} className={fit === "contain" ? "object-contain" : "object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"} />
            <span className="absolute bottom-3 right-3 flex size-11 items-center justify-center rounded-full bg-[#061625]/90 text-white transition-colors group-hover:bg-[#061625]">
              <Expand className="size-5" aria-hidden="true" />
            </span>
          </button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-[#061625]/80" />
          <Dialog.Content className="fixed inset-3 z-[61] mx-auto flex max-w-6xl flex-col rounded-2xl border border-white/25 bg-[#061625] p-3 text-white shadow-xl sm:inset-6 sm:p-5">
            <div className="flex shrink-0 items-center justify-between gap-3 pb-3">
              <Dialog.Title className="font-display text-xl italic sm:text-3xl">{title}</Dialog.Title>
              <Dialog.Close aria-label="Close photo" className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/60 bg-white/10 hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE9739]">
                <X className="size-5" aria-hidden="true" />
              </Dialog.Close>
            </div>
            <Dialog.Description className="sr-only">{alt}</Dialog.Description>
            <div className="relative min-h-0 flex-1">
              <Image src={src} alt={alt} fill sizes="(min-width: 1152px) 1100px, 100vw" className="object-contain" />
            </div>
            {fit === "contain" && (
              <a href={src} target="_blank" rel="noopener noreferrer" className="mx-auto mt-2 inline-flex min-h-11 shrink-0 items-center px-3 text-sm font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE9739]">
                Open full-size chart ↗
              </a>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <figcaption className="px-4 py-3 text-sm leading-relaxed"><strong>{title}</strong>{credit && <> · {credit}</>}</figcaption>
    </figure>
  );
}
