"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, Play, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const videoId = "UAXX-I4fmCQ";

export function WhiteBayFilm() {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button variant="outline" className="h-auto min-h-11 whitespace-normal rounded-full border-white/70 bg-[#061625]/45 px-4 text-white hover:bg-[#061625]">
          <Play aria-hidden="true" /> Watch White Bay Drone Footage
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-[#061625]/85" />
        <Dialog.Content className="fixed inset-x-3 top-1/2 z-[61] mx-auto max-w-4xl -translate-y-1/2 rounded-2xl bg-[#061625] p-3 text-white shadow-xl sm:inset-x-6 sm:p-5">
          <div className="flex items-center justify-between gap-3 pb-3">
            <Dialog.Title className="font-display text-xl italic sm:text-3xl">White Bay, Jost Van Dyke</Dialog.Title>
            <Dialog.Close asChild>
              <Button type="button" variant="outline" size="icon" className="size-11 rounded-full border-white/60 bg-white/10 text-white hover:bg-white/25" aria-label="Close footage"><X aria-hidden="true" /></Button>
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Aerial footage of White Bay from Don’t Wonder Explore.</Dialog.Description>
          <iframe
            title="Aerial footage of White Bay, Jost Van Dyke"
            className="aspect-video w-full rounded-xl bg-black"
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&playsinline=1`}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
          <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 px-1 text-sm text-white underline underline-offset-4">
            Watch on YouTube · Don’t Wonder Explore <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
