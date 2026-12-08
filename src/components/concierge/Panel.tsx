"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Anchor, X } from "lucide-react";
import type { ReactNode } from "react";

export const control = "min-h-11 rounded-lg border border-[#061625]/25 bg-white px-3 py-2 text-sm text-[#061625] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D85F2D]";
export const chip = "min-h-10 rounded-full border border-[#061625]/20 bg-white px-3 py-1.5 text-sm font-medium text-[#061625] hover:border-[#D85F2D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D85F2D] disabled:opacity-50 aria-pressed:border-[#D85F2D] aria-pressed:bg-[#EE9739]/25";
export const action = "inline-flex min-h-11 items-center justify-center rounded-lg bg-[#EE9739] px-4 py-2 text-sm font-semibold text-[#061625] hover:bg-[#EA6F33] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D85F2D] disabled:opacity-50";
export const textLink = "rounded underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D85F2D]";

export function Panel({ title, description, children, onCloseAutoFocus }: {
  title: string;
  description: string;
  children: ReactNode;
  onCloseAutoFocus?: (event: Event) => void;
}) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[80] bg-[#061625]/60" />
      <Dialog.Content onCloseAutoFocus={onCloseAutoFocus} className="fixed inset-x-0 bottom-0 z-[81] flex max-h-[94dvh] min-h-[min(420px,85dvh)] flex-col overflow-hidden rounded-t-2xl bg-[#F8F7F4] text-[#061625] shadow-2xl focus:outline-none sm:inset-x-auto sm:bottom-5 sm:right-5 sm:max-h-[calc(100dvh-2.5rem)] sm:w-[min(780px,calc(100vw-2.5rem))] sm:rounded-2xl">
        <header className="flex shrink-0 items-start gap-3 bg-[#061625] px-4 py-4 text-white sm:px-6">
          <Anchor aria-hidden="true" className="mt-1 size-5 shrink-0 text-[#EE9739]" />
          <div className="flex-1">
            <Dialog.Title className="font-display text-xl italic sm:text-2xl">{title}</Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-white/80">{description}</Dialog.Description>
          </div>
          <Dialog.Close autoFocus aria-label="Close concierge" className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#EE9739]">
            <X aria-hidden="true" className="size-5" />
          </Dialog.Close>
        </header>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
