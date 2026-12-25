"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

export default function YachtDetailError({ reset }: { reset: () => void }) {
  const { id } = useParams<{ id: string }>();
  return (
    <section className="container mx-auto max-w-4xl px-4 py-16 text-[#061625]">
      <h1 className="font-display text-4xl italic">Charter yacht</h1>
      <p className="my-4" role="status">Live rates and availability are temporarily unavailable. Your yacht reference is {id}.</p>
      <div className="flex flex-wrap items-center gap-5">
        <Link id="enquire" href="/request-my-yacht-proposal#enquire" className="inline-flex min-h-11 items-center rounded-full bg-[#EE9739] px-5 font-semibold">
          Request a charter proposal
        </Link>
        <Link href="/charter-yachts" className="underline">Browse yachts</Link>
        <button type="button" className="min-h-11 font-semibold underline" onClick={reset}>Try again</button>
      </div>
    </section>
  );
}
