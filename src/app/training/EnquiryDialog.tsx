"use client";

import { useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { TrainingEnquiryForm } from "./TrainingEnquiryForm";
import { trainingProgrammes, type TrainingProgramme, type TrainingSelection } from "./enquiry-options";

interface EnquiryDialogProps {
  open: boolean;
  onClose: () => void;
  programme: TrainingProgramme;
  preset?: TrainingSelection;
}

export default function EnquiryDialog({ open, onClose, programme, preset }: EnquiryDialogProps) {
  const returnFocus = useRef<HTMLElement | null>(null);

  return (
    <Dialog.Root open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-[#061625]/70" />
        <Dialog.Content
          onOpenAutoFocus={() => {
            returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocus.current?.focus();
          }}
          className="fixed inset-x-2 top-1/2 z-[61] mx-auto max-h-[calc(100dvh-1rem)] max-w-2xl -translate-y-1/2 overflow-y-auto rounded-lg bg-white p-4 shadow-xl sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <Dialog.Title className="font-display text-2xl text-[#061625]">Training Enquiry</Dialog.Title>
              <Dialog.Description className="mt-2 text-sm text-muted-foreground">
                Ask about {trainingProgrammes[programme].label}. The team will confirm availability and next steps.
              </Dialog.Description>
            </div>
            <Dialog.Close aria-label="Close" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#061625] hover:bg-[#F8F7F4] focus-visible:ring-2 focus-visible:ring-[#EE9739]">
              <X aria-hidden="true" className="h-5 w-5" />
            </Dialog.Close>
          </div>

          {(preset?.passage || preset?.date || preset?.pkg) && (
            <div className="mb-5 rounded-lg bg-[#F8F7F4] p-4 text-sm text-[#061625]">
              {preset.passage && <p>{preset.passage}</p>}
              {preset.date && <p>Dates · {preset.date}</p>}
              {preset.pkg && <p>Package · {preset.pkg === "vip" ? "VIP" : "Standard"}</p>}
            </div>
          )}

          <TrainingEnquiryForm
            programme={programme}
            selection={preset}
            fields={[
              { name: "experience", label: "Experience", options: ["Beginner", "Intermediate", "Advanced"] },
              { name: "qualifications", label: "Current qualifications", placeholder: "RYA, ASA, NauticEd or relevant experience" },
            ]}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
