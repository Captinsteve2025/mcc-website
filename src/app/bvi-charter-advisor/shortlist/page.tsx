import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SharedShortlist } from "@/components/concierge/Shortlist";
import { advisorFixtureMode } from "@/lib/concierge/preview";
import { advisorPath } from "@/lib/concierge/favourites";

export const metadata: Metadata = {
  title: "Shared yacht shortlist | My Caribbean Charters",
  robots: { index: false, follow: false }, referrer: "no-referrer",
};

export default function ShortlistPage() {
  return <div className="min-h-screen bg-[#F8F7F4] text-[#061625]">
    <header className="bg-[#061625] px-5 py-5 text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <Link href="/"><Logo /></Link>
        <Link href={advisorPath} className="inline-flex items-center text-sm underline underline-offset-4">Open Charter Advisor</Link>
      </div>
    </header>
    <section className="mx-auto max-w-6xl space-y-5 px-4 py-10">
      <h1 className="font-display text-4xl italic">Shared yacht shortlist</h1>
      <p>This read-only list shows published starting rates. The sender’s trip details stay private, so the rates here may differ from those shown for their group.</p>
      {advisorFixtureMode() && <p>Preview only. These December 2026 examples have no live pricing or calendar.</p>}
      <SharedShortlist />
    </section>
  </div>;
}
