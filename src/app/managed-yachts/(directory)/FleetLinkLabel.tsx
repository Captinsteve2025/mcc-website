"use client";

import { useLinkStatus } from "next/link";

export function FleetLinkLabel({ yachtName }: { yachtName: string }) {
  const { pending } = useLinkStatus();

  return (
    <p className="mt-4 text-sm font-medium underline underline-offset-4">
      View {yachtName}
      <span role="status" className="ml-2 inline-block no-underline">
        {pending ? "Opening…" : null}
      </span>
    </p>
  );
}
