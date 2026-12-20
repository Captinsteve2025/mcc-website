import type { ReactNode } from "react";
import { FavouritesLink } from "@/components/concierge/FavouriteControls";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Managed Yachts | My Caribbean Charters",
  alternates: { canonical: "https://www.mycaribbeancharters.com/managed-yachts" },
  description:
    "Yachts under full management with My Caribbean Charters — maintenance, clearing and charter administration handled end to end.",
};

export default function ManagedYachtsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8f7f4]">
      <Header />
      <div className="flex-1">
        <section className="bg-[#061625] px-4 pb-10 pt-28 text-white md:pb-14 md:pt-40">
          <div className="container mx-auto px-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#EE9739]">Full Management</p>
            <h1 className="font-display text-4xl font-normal italic leading-tight md:text-6xl">Managed Yachts</h1>
            <p className="mt-4 max-w-2xl text-white/80">
              Yachts whose maintenance, clearing and charter administration we handle end to end — so ownership stays
              effortless and every charter runs smoothly.
            </p>
            <div className="mt-4"><FavouritesLink /></div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-14">
          {children}
        </section>
      </div>
      <Footer />
    </div>
  );
}
