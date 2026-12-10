"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { emptyTrip, readTrip, type Trip } from "@/lib/concierge/trip";
import { action, Panel } from "./Panel";
import { RequestForm } from "./RequestForm";
import { readSession, updateSession } from "./session";

export function CourtesyHold({ id, name, initial }: { id: string; name: string; initial: Partial<Trip> }) {
  const [open, setOpen] = useState(false);
  const [trip, setTrip] = useState<Trip | null>(null);

  return (
    <Dialog.Root open={open} onOpenChange={value => {
      if (value && !trip) {
        const session = readSession().trip ?? emptyTrip;
        setTrip({ ...readTrip({ ...session, ...initial }), flexible: false, destination: initial.destination ?? session.destination ?? "any" });
      }
      setOpen(value);
    }}>
      <Dialog.Trigger asChild>
        <button type="button" className={action}>Request a courtesy hold</button>
      </Dialog.Trigger>
      <Panel title="Courtesy hold" description="Ask MCC to review a hold for your charter dates.">
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          {trip && <RequestForm target={{ kind: "hold", id, name }} initialTrip={trip} entryPoint="yacht_detail" onTrip={value => {
            setTrip(value);
            updateSession({ trip: value });
          }} />}
        </div>
      </Panel>
    </Dialog.Root>
  );
}
