"use client";

import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { useState } from "react";
import { ConciergeTrigger } from "@/components/concierge/CharterConcierge";
import { FavouriteHeart } from "@/components/concierge/FavouriteControls";
import { readSession, updateSession } from "@/components/concierge/session";
import { managedYachtPreviews } from "@/lib/managed-yacht-previews";
import { emptyTrip, yachtHref } from "@/lib/concierge/trip";

// Seven-night examples provided for the Advisor design review only.
const examples = [
  { ...managedYachtPreviews[0], image: "/images/sail-stay/aquanimity.webp", tier: "Value", rates: [24600,24600,26000,27400] },
  { id: "6ab6870ed2f6223ab118f2ff", name: "SONGBIRD", image: "/images/sail-stay/songbird.webp", guests: 10, cabins: 5, tier: "Premium", rates: [0,0,0,33000] },
  { ...managedYachtPreviews[1], tier: "Luxury", rates: [43000,44000,45000,46000] },
];
const action = "min-h-11 text-sm font-bold underline underline-offset-2";
const primary = "mt-2 min-h-12 w-full rounded-full bg-[#EE9739] text-sm font-bold hover:bg-[#EA6F33]";

export default function PriceExamples() {
  const [selection, select] = useState<number>();
  const guests = selection ?? 8;
  const [more, setMore] = useState("");
  const eligible = examples.filter(yacht => yacht.guests >= guests);
  return <section aria-labelledby="guest-title" className="bg-white py-11 text-center">
    <h2 id="guest-title" className="px-4 font-display text-3xl italic sm:text-4xl">How many guests are sailing?</h2>
    <div className="my-5 flex flex-wrap justify-center gap-1 sm:gap-2">
      {[2,4,6,8,10,12].map(count => <button key={count} type="button" aria-pressed={selection === count}
        className="min-h-11 w-11 rounded-full border border-[#061625]/25 font-bold hover:border-[#EE9739] aria-pressed:bg-[#061625] aria-pressed:text-white sm:h-[50px] sm:w-[62px] sm:text-lg"
        onClick={() => {
          select(count);
          setMore("");
          const trip = readSession().trip;
          updateSession({trip: {...trip, guests: count, destination: "british-virgin-islands", style: "crewed",
            ...(trip.children && trip.children > count ? {children: undefined, youngest: undefined} : {})}});
        }}>{count}</button>)}
    </div>
    <p aria-live="polite" className="px-4">{eligible.length === 3 ? "Compare three weekly price brackets in the BVI" : eligible.length ? "One BVI example fits your group" : "Ask Andrea for larger yachts or a tandem charter"} · Example for {guests} guests</p>
    <div className="mx-auto mt-6 grid w-[90%] max-w-[1184px] justify-center gap-5 md:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
      {eligible.map(yacht => {
        const rate = yacht.rates[guests / 2 - 1];
        const managed = yacht.name !== "SONGBIRD";
        const spare = yacht.guests - guests;
        return <article key={yacht.id} className="mx-auto flex w-full max-w-[400px] flex-col overflow-hidden rounded-2xl border border-[#061625]/15 text-left">
          <div className="relative aspect-video">
            <YachtPhoto src={yacht.image} alt={yacht.name} />
            <FavouriteHeart overlay id={yacht.id} name={yacht.name} entryPoint="advisor" />
          </div>
          <div className="flex flex-1 flex-col p-5 text-sm md:px-3 lg:px-5">
            <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#914600]">{yacht.tier}</p>
            <h3 className="my-2 font-display text-2xl italic">{yacht.name}</h3>
            <strong>Chef · Watersports</strong>
            <div className="my-2 min-h-6">{managed && <span className="inline-block rounded-full bg-[#EE9739]/25 px-3 py-1 text-xs font-bold">MCC Managed</span>}</div>
            <p>{yacht.name === "ATLAS" ? "Power Catamaran" : "Catamaran"} · {yacht.guests} guests · {yacht.cabins} cabins</p>
            <p className="my-2 text-lg font-bold">{rate ? "USD $" + rate.toLocaleString("en-US") + " per week" : "Request a weekly rate"}</p>
            {rate ? <p>About ${Math.round(rate / guests / 7)} per guest per night</p> : null}
            <p className="text-[13px]">Based on {guests} guests and 7 nights</p>
            <p className="my-3 min-h-9 text-[13px] leading-[18px]">All-inclusive · Indicative rate · Availability to be confirmed by MCC</p>
            <p className="mb-4 flex-1">{managed ? `With ${yacht.cabins} guest cabins, ${yacht.name} accommodates your group of ${guests}. Our BVI team manages this yacht directly.` : `Room for ${guests} guests${spare ? " with space for " + spare + " more" : ""}.`}</p>
            <a className={action + " flex items-center"} href={managed ? "/managed-yachts/" + yacht.name.toLowerCase() : yachtHref(yacht.id, {...emptyTrip, guests, destination:"british-virgin-islands"})}>Explore yacht ↗</a>
            <button className={action + " text-left"} aria-expanded={more === yacht.id} onClick={() => setMore(more === yacht.id ? "" : yacht.id)}>More around this price</button>
            {more === yacht.id && <div className="rounded-lg bg-[#F8F7F4] p-3">Ask Andrea for comparable {yacht.tier.toLowerCase()} yachts for {guests} guests.<br/><ConciergeTrigger view="expert" className={action}>Talk to Andrea</ConciergeTrigger></div>}
            <ConciergeTrigger view="expert" className={primary}>Check availability</ConciergeTrigger>
          </div>
        </article>;
      })}
    </div>
    <p className="mt-6 px-4 text-sm">Preview rates for seven nights. Andrea can confirm inclusions, pricing and availability.</p>
    <div className="mt-3 flex justify-center gap-7">
      <ConciergeTrigger view="expert" className={action}>Talk to Andrea</ConciergeTrigger>
      <ConciergeTrigger view="favourites" className={action}>View favourites</ConciergeTrigger>
    </div>
  </section>;
}
