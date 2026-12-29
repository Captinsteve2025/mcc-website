"use client";

import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { useEffect, useState } from "react";
import { ConciergeTrigger } from "@/components/concierge/CharterConcierge";
import { FavouriteHeart } from "@/components/concierge/FavouriteControls";
import { readSession, updateSession } from "@/components/concierge/session";

import { type Match, emptyTrip, yachtHref } from "@/lib/concierge/trip";

const tiers = ["Value", "Premium", "Luxury"];
const detail = (yacht: Match, guests: number) =>
  ["ATLAS", "AQUANIMITY"].includes(yacht.name) ? "/managed-yachts/" + yacht.name.toLowerCase()
  : yachtHref(yacht.id, {...emptyTrip, guests, destination: "british-virgin-islands"});

const action = "min-h-11 text-sm font-bold underline underline-offset-2";
const primary = "mt-2 min-h-12 w-full rounded-full bg-[#EE9739] text-sm font-bold hover:bg-[#EA6F33]";
const card = "mx-auto flex w-full max-w-[400px] flex-col overflow-hidden rounded-2xl border border-[#061625]/15 text-left";

// Match the photo and typical text area while live prices load. The cards
// stack on phones, so an empty grid can move the next section by three screens.
function LoadingExamples() {
  return tiers.map(tier => (
    <div key={tier} aria-hidden="true" className={card}>
      <div className="aspect-video bg-[#061625]/10" />
      <div className="flex min-h-[31rem] flex-col gap-4 p-5 md:min-h-[40rem] lg:min-h-[31rem]">
        <div className="h-3 w-1/3 rounded bg-[#061625]/10" />
        <div className="h-7 w-2/3 rounded bg-[#061625]/10" />
        <div className="h-4 rounded bg-[#061625]/5" />
        <div className="h-4 w-3/4 rounded bg-[#061625]/5" />
        <div className="mt-auto h-12 rounded-full bg-[#061625]/10" />
      </div>
    </div>
  ));
}

export default function PriceExamples({ samples }: { samples: boolean }) {
  const [selection, select] = useState<number>();
  const guests = selection ?? 8;
  const [more, setMore] = useState("");
  const [results, setResults] = useState<{ count: number; matches: Match[]; additional: Match[]; failed?: boolean }>();
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/charter-concierge/search", {
          method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal,
          body: JSON.stringify({ advisor: true, trip: { ...emptyTrip, destination: "british-virgin-islands", style: "crewed", guests } }),
        });
        if (!response.ok) throw new Error();
        const {matches, additional}: {matches: Match[]; additional: Match[]} = await response.json();
        // Include an independent mid-range option when it fits the same rate basis.
        if (matches.length === 3 && matches.every(item => item.managed)) {
          const [low, middle, high] = matches;
          const index = additional.findIndex(item => !item.managed && item.basis === middle.basis &&
            item.amount && low.amount && high.amount && item.amount > low.amount && item.amount < high.amount);
          if (index >= 0) [matches[1], additional[index]] = [additional[index], middle];
        }
        if (!controller.signal.aborted) setResults({count: guests, matches, additional});
      } catch {
        if (!controller.signal.aborted) setResults({count: guests, matches: [], additional: [], failed: true});
      }
    }
    void load();
    return () => controller.abort();
  }, [guests]);
  const current = results?.count === guests ? results : undefined;
  const eligible = current?.matches ?? [];
  const comparable = eligible.length === 3 && eligible.every(item =>
    item.amount && item.basis?.startsWith("USD|7|") && item.basis === eligible[0].basis);
  return <section aria-labelledby="guest-title" className="bg-white pt-11 pb-10 text-center">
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
    <p aria-live="polite" className="min-h-[4.5em] px-4 min-[375px]:min-h-[3em] sm:min-h-6">{!current ? "Finding BVI yachts…" : current.failed ? "Catalogue unavailable. Please contact Andrea" : comparable ? "Compare three weekly price brackets in the BVI" : eligible.length ? "BVI yachts for your group" : "Ask Andrea for larger yachts or a tandem charter"} · Example for {guests} guests</p>
    <div aria-busy={!current} className="mx-auto mt-6 grid w-[90%] max-w-[1184px] grid-cols-1 justify-center gap-5 md:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
      {!current && <LoadingExamples />}
      {eligible.map((yacht, index) => {
        const rate = yacht.basis?.startsWith("USD|7|") ? yacht.amount : null;
        const managed = yacht.managed;
        const spare = (yacht.capacity ?? guests) - guests;
        const image = samples && ["AQUANIMITY","SONGBIRD"].includes(yacht.name)
          ? "/images/sail-stay/" + yacht.name.toLowerCase() + ".webp" : yacht.image;
        const alternatives = [...eligible, ...(current?.additional ?? [])].filter(item =>
          item.id !== yacht.id && item.basis === yacht.basis && item.amount && rate && Math.abs(item.amount - rate) <= rate * .25)
          .sort((a,b) => Math.abs(a.amount! - rate!) - Math.abs(b.amount! - rate!));
        return <article key={yacht.id} className={card}>
          <div className="relative aspect-video lg:[&_button]:size-[72px] lg:[&_svg]:size-9 lg:[&_span]:right-3 lg:[&_span]:top-3">
            <div className="absolute inset-0">{image ? <YachtPhoto src={image} alt={yacht.name} /> : <div className="grid h-full place-items-center bg-[#F8F7F4]">Photo not available</div>}</div>
            <FavouriteHeart overlay id={yacht.id} name={yacht.name} entryPoint="advisor" />
          </div>
          <div className="flex flex-1 flex-col p-5 text-sm md:px-3 lg:px-5">
            <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#914600]">{comparable && rate ? tiers[index] : "BVI charter"}</p>
            <h3 className="my-2 font-display text-2xl italic">{yacht.name}</h3>
            <strong>{samples && ["SONGBIRD","ATLAS","AQUANIMITY"].includes(yacht.name) ? "Chef · Watersports" : yacht.highlights?.slice(0,2).join(" · ")}</strong>
            <p>{[yacht.yachtType, yacht.capacity && yacht.capacity + " guests", yacht.cabins && yacht.cabins + " cabins"].filter(Boolean).join(" · ")}</p>
            <p className="my-2 text-lg font-bold">{rate ? "USD $" + rate.toLocaleString("en-US") + " per week" : yacht.rate}</p>
            {rate ? <p>About ${Math.round(rate / guests / 7)} per guest per night</p> : null}
            <p className="text-[13px]">Based on {guests} guests and 7 nights</p>
            <p className="my-3 min-h-9 text-[13px] leading-[18px]">{yacht.basis?.split("|")[3] ?? "Terms to confirm"} · Indicative rate · Availability to be confirmed by MCC</p>
            <p className="mb-4 flex-1">{!samples ? yacht.fitReason : managed ? `With ${yacht.cabins} guest cabins, ${yacht.name} accommodates your group of ${guests}. Our BVI team manages this yacht directly.` : `Room for ${guests} guests${spare ? " with space for " + spare + " more" : ""}.`}</p>
            <a className={action + " flex items-center"} href={detail(yacht, guests)}>Explore yacht ↗</a>
            <button className={action + " text-left"} aria-expanded={more === yacht.id} onClick={() => setMore(more === yacht.id ? "" : yacht.id)}>More around this price</button>
            {more === yacht.id && <div className="rounded-lg bg-[#F8F7F4] p-3">{alternatives.length ? alternatives.slice(0,3).map(item =>
              <a key={item.id} href={detail(item, guests)} className="block py-2 underline">{item.name} · {item.rate}</a>
            ) : "Ask Andrea for similar yachts."}<br/><ConciergeTrigger view="expert" className={action}>Talk to Andrea</ConciergeTrigger></div>}
            <ConciergeTrigger view="expert" className={primary}>Check availability</ConciergeTrigger>
          </div>
        </article>;
      })}
    </div>
    <p className="mt-6 px-4 text-sm">{samples ? "Preview" : "Indicative"} rates for seven nights. Andrea can confirm inclusions, pricing and availability.</p>
    <div className="mt-3 flex justify-center gap-7">
      <ConciergeTrigger view="expert" className={action}>Talk to Andrea</ConciergeTrigger>
      <ConciergeTrigger view="favourites" className={action}>View favourites</ConciergeTrigger>
    </div>
  </section>;
}
