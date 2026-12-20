"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Copy, Heart, Mail, Share2 } from "lucide-react";
import { favouriteKey, shortlistPath } from "@/lib/concierge/favourites";
import { yachtHref, type Trip } from "@/lib/concierge/trip";
import { pushMccEvent, type TrackingEntry } from "@/lib/mcc-tracking";
import { FavouriteHeart, useFavourites } from "./FavouriteControls";
import { Comparison, loadSelection, Photo, useSelection, type Selection } from "./Shortlist";
import { action, chip, textLink } from "./Panel";
import { RequestForm } from "./RequestForm";
import AdvisorEnquiry from "./AdvisorEnquiry";

type Mode = "compare" | "share" | "email" | "enquire";
type Props = { trip: Trip; entryPoint: TrackingEntry; onTrip: (trip: Trip) => void; onBack: () => void };

export default function Favourites(props: Props) {
  const keys = useFavourites();
  if (!keys.length) return <div className="space-y-4 py-6 text-center">
    <Heart className="mx-auto size-8" aria-hidden="true" />
    <h3 className="font-display text-2xl italic">No Favourites yet</h3>
    <p className="text-sm">Tap the heart on a yacht to save it here. Save up to six on this browser.</p>
    <button type="button" onClick={props.onBack} className={action}>Find yachts with the Advisor</button>
  </div>;
  return <SavedYachts {...props} ids={keys} />;
}

function SavedYachts({ ids, trip, onTrip, entryPoint }: Props & { ids: string[] }) {
  const [excluded, setExcluded] = useState<string[]>([]);
  const [mode, setMode] = useState<Mode>();
  const [selection, setSelection] = useState<Selection>();
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const request = useRef<AbortController>();
  const { data, error, retry } = useSelection(JSON.stringify({ ids, trip }));
  const selected = data?.rows.flatMap(row => row.yacht && !excluded.includes(row.id) ? [row.yacht] : []) ?? [];
  const count = selected.length;
  const fields = { entryPoint, destination: trip.destination, guests: trip.guests };

  useEffect(() => {
    // An edit in another tab must not leave a previous signed selection on screen.
    setSelection(undefined);
    setPending(false);
    setNotice("");
    return () => request.current?.abort();
  }, [ids]);

  useEffect(() => {
    heading.current?.focus();
  }, [mode]);

  async function choose(next: Mode) {
    if (!data || pending || !count) return;
    setNotice("");
    if (next === "compare") {
      pushMccEvent("mcc_advisor_comparison_viewed", fields, selected.map(yacht => yacht.id).sort().join(","));
      setMode(next);
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    try {
      // Never reuse an all-results or partially resolved signature for a subset.
      const result = count === data.rows.length ? data : await loadSelection(JSON.stringify({
        ids: selected.map(yacht => favouriteKey(yacht.id)), trip,
      }), controller.signal);
      if (controller.signal.aborted) return;
      if (!result.shortlist || !result.share || result.rows.length !== count ||
        !result.rows.every((row, index) => row.yacht?.id === selected[index].id)) {
        setNotice("We couldn’t verify every selected yacht. Please refresh your Favourites.");
        return;
      }
      setSelection(result);
      setMode(next);
      if (next === "email") pushMccEvent("mcc_advisor_email_started", fields, crypto.randomUUID());
      if (next === "enquire") pushMccEvent("mcc_advisor_enquiry_started", fields, crypto.randomUUID());
    } catch {
      if (!controller.signal.aborted) setNotice("We couldn’t check the selection. Please try again.");
    } finally {
      if (!controller.signal.aborted) setPending(false);
    }
  }

  const matches = selection?.rows.flatMap(row => row.yacht ? [row.yacht] : []) ?? [];
  const back = <button className={textLink + " min-h-11 text-sm"} onClick={() => { setMode(undefined); setSelection(undefined); }}>Back to Favourites</button>;
  if (selection?.shortlist && mode && mode !== "compare") return <div className="space-y-3">
    {back}
    <h3 ref={heading} tabIndex={-1} className="font-display text-2xl italic">
      {mode === "share" ? "Share your shortlist" : mode === "email" ? "Email selected yachts" : "Enquire about your selection"}
    </h3>
    {mode === "share" && selection.share && <Share token={selection.share} names={matches.map(yacht => yacht.name)} entryPoint={entryPoint} />}
    {mode === "enquire" && <AdvisorEnquiry trip={trip} favourites={{ token: selection.shortlist, names: matches.map(yacht => yacht.name) }} />}
    {mode === "email" && (trip.guests ?
      <RequestForm initialTrip={trip} target={{ kind: "shortlist", matches, token: selection.shortlist, favourites: true }} entryPoint={entryPoint} onTrip={onTrip} />
      : <form className="flex flex-wrap items-end gap-3" onSubmit={event => {
        event.preventDefault();
        onTrip({ ...trip, guests: Number(new FormData(event.currentTarget).get("guests")) });
      }}>
        <label className="grid gap-2 text-sm">Number of guests
          <input type="number" name="guests" min={1} max={100} required className="min-h-11 rounded-lg border px-3" />
        </label>
        <button className={action}>Continue</button>
      </form>)}
  </div>;

  return <div className="space-y-4">
    <h3 tabIndex={-1} ref={heading} className="font-display text-2xl italic">{mode === "compare" ? "Compare yachts" : "Your saved yachts"}</h3>
    {mode === "compare" && back}
    {(error || notice) && <p role="alert">{error ?? notice}</p>}
    {!data && !error && <p role="status">Checking yacht details…</p>}
    {(error || notice || data?.rows.some(row => row.unavailable)) && <button className={chip} onClick={retry}>Refresh Favourites</button>}
    {data && <div className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-3 ring-1 ring-[#061625]/10">
      <span className="w-full text-sm font-semibold" aria-live="polite">{pending ? "Verifying selection…" : count + " selected"}</span>
      <button className={action} disabled={pending || !count} onClick={() => choose("enquire")}>Enquire about selected yachts</button>
      {mode !== "compare" && <button className={chip} disabled={pending || count < 2} onClick={() => choose("compare")}>Compare</button>}
      <button className={chip} disabled={pending || !count} onClick={() => choose("share")}><Share2 aria-hidden="true" className="mr-1 inline size-4" /> Share</button>
      <button className={chip} disabled={pending || !count} onClick={() => choose("email")}><Mail aria-hidden="true" className="mr-1 inline size-4" /> Email</button>
    </div>}
    {mode === "compare" && count > 0 ? <Comparison yachts={selected} trip={trip} /> : <>
      <p className="text-sm">Choose which yachts to include. Rates are indicative and availability needs MCC confirmation.</p>
      {ids.map(key => {
        const id = key.slice(4);
        const row = data?.rows.find(row => row.id === id);
        const yacht = row?.yacht;
        if (!yacht && !row && !error) return null;
        return <article key={key} className="relative flex min-w-0 flex-wrap gap-3 rounded-xl bg-white p-3 pr-14 text-sm">
          <FavouriteHeart overlay id={id} name={yacht?.name ?? "listing ending " + id.slice(-6)} entryPoint={entryPoint} />
          {yacht ? <>
            <div className="w-28 sm:w-40"><Photo yacht={yacht} /></div>
            <div className="min-w-0 flex-1 basis-44 [overflow-wrap:anywhere]">
              <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
                <input type="checkbox" className="size-5 shrink-0 accent-[#061625]" checked={!excluded.includes(id)} disabled={pending}
                  onChange={event => setExcluded(event.target.checked ? excluded.filter(item => item !== id) : [...excluded, id])} />
                {yacht.name}
              </label>
              <p>{yacht.reason}</p><p className="mt-1 text-xs text-[#061625]/75">{yacht.rate}</p>
              <Link className={textLink + " inline-flex min-h-11 items-center"} prefetch={false} href={yachtHref(id, trip)}>Explore yacht<span className="sr-only"> {yacht.name}</span></Link>
            </div>
          </> : <p className="py-2">Listing ending {id.slice(-6)} · {row && !row.unavailable ? "No longer listed" : "Temporarily unavailable"}</p>}
        </article>;
      })}
    </>}
  </div>;
}

function Share({ token, names, entryPoint }: { token: string; names: string[]; entryPoint: TrackingEntry }) {
  const url = new URL(shortlistPath + "#" + token, window.location.origin).href;
  const [status, setStatus] = useState("");
  const input = useRef<HTMLInputElement>(null);
  async function share(copy: boolean) {
    try {
      if (copy) await navigator.clipboard.writeText(url);
      else await navigator.share({ title: "My MCC yacht shortlist", url });
      pushMccEvent("mcc_advisor_shortlist_shared", { entryPoint }, token.slice(-16));
      setStatus(copy ? "Link copied" : "Link shared");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      input.current?.select();
      setStatus("Select and copy the link below.");
    }
  }
  return <div className="space-y-4 text-sm">
    <p className="font-semibold">{names.join(", ")}</p>
    <p>Anyone with this link can view these yachts for seven days. Your contact details and trip plans stay private.</p>
    <div className="flex flex-wrap gap-2">
      <button className={action} onClick={() => share(true)}><Copy className="mr-2 size-4" aria-hidden="true" />Copy link</button>
      {typeof navigator.share === "function" && <button className={chip} onClick={() => share(false)}>Share link</button>}
    </div>
    <p role="status">{status}</p>
    <input aria-label="Read-only shortlist link" ref={input} readOnly value={url} onFocus={event => event.target.select()} className="min-h-11 w-full rounded-lg border px-3" />
  </div>;
}
