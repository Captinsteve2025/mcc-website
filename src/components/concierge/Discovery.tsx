"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { track } from "@vercel/analytics";
import { destinations, type Match, type Trip } from "@/lib/concierge/trip";
import { chip, textLink } from "./Panel";

type Mode = "all" | "less" | "luxury";
type Props = {
  items: Match[]; saved: string[]; partial: boolean; trip: Trip;
  card: (match: Match, position: number) => ReactNode;
  initial: number; onLimit: (value: number) => void; discuss: (items: Match[]) => void;
  expert: () => void; adjust: () => void; favourites: () => void;
  expand: () => void;
};

function comforts(m: Match) {
  return (m.highlights ?? []).filter(h => h !== "Families welcome");
}

export function Discovery({ initial, onLimit, discuss, items, saved, partial, trip, card, expert, adjust, favourites, expand }: Props) {
  const [limit, setLimit] = useState(initial);
  const [alternate, setAlternate] = useState(3);
  const [mode, setMode] = useState<Mode>("all");
  const [compare, setCompare] = useState(false);
  const [anchor, setAnchor] = useState<Match>();
  const [offset, setOffset] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const lock = useRef(false);
  const selected = items.filter(m => saved.includes("cya:" + m.id.toLowerCase()));
  const displayed = items.slice(0, limit).filter(m => m.basis && m.amount);
  const priced = displayed.sort((a,b) => a.amount! - b.amount!);
  const reference = anchor ?? selected.find(m => m.amount && m.basis) ?? priced[Math.floor(priced.length / 2)];
  const pool = mode === "all" ? items : mode === "less"
    ? items.filter(m => reference?.amount && m.basis === reference.basis && m.amount && m.amount < reference.amount)
        .sort((a,b) => b.amount! - a.amount!)
    : items.filter(m => comforts(m).length >= 2 || (m.cabins ?? 0) > Math.ceil((trip.guests ?? 0) / 2))
        .sort((a,b) => comforts(b).length - comforts(a).length || (b.cabins ?? 0) - (a.cabins ?? 0));
  const visible = pool.slice(0, mode === "all" ? limit : alternate);
  const count = visible.length;
  const more = Math.min(3, pool.length - count);
  const last = count ? Math.floor((count - 1) / 3) * 3 : 0;
  const choices = selected.length >= 2 && selected.length <= 3 ? selected : visible.slice(last);
  const [picked, setPicked] = useState<string[]>([]);
  const picking = selected.length > 3;
  const comparison = picking ? selected.filter(m => picked.includes(m.id)) : choices;
  const complete = !partial && !more && mode === "all";
  useEffect(() => {
    if (offset === null) return;
    const focus = root.current?.querySelector<HTMLElement>('[data-row="' + offset + '"]') ?? root.current;
    focus?.focus({ preventScroll: true });
    const scroller = focus?.closest<HTMLElement>("[data-advisor-scroll]");
    if (focus && scroller) {
      scroller.scrollBy({
        top: focus.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 12,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
    const timer = window.setTimeout(() => { lock.current = false; setOffset(null); }, 450);
    return () => { window.clearTimeout(timer); lock.current = false; };
  }, [offset]);
  useEffect(() => {
    if (complete) track("concierge_results_exhausted", { count });
  }, [complete, count]);
  function refine(next: Mode) {
    setAnchor(next === "all" ? undefined : reference);
    setAlternate(3);
    setMode(next);
    setCompare(false);
    setOffset(0);
    if (next !== "all") track(next === "less" ? "concierge_less_expensive_clicked" : "concierge_more_luxurious_clicked");
  }
  function append() {
    if (lock.current || !more) return;
    lock.current = true;
    setCompare(false);
    setOffset(count);
    if (mode === "all") {
      setLimit(count + more);
      onLimit(count + more);
    } else setAlternate(count + more);
    track("concierge_show_more_clicked", { mode, count, partial });
    track("concierge_additional_results_viewed", { mode, count: count + more, batch: count / 3 + 1, partial });
  }
  return <div ref={root} tabIndex={-1} className="space-y-4">
    <div tabIndex={-1} data-row={0} className="space-y-2 text-sm">
      {mode === "all" ? <p>For your group of {trip.guests}{trip.destination && trip.destination !== "any" ? " · " + destinations[trip.destination] : ""}</p>
        : <><button className={textLink} onClick={() => refine("all")}>Back to my recommendations</button>
          <p>{mode === "less" ? "Lower published rates than " + reference?.name + " on the same terms" : "More space or a range of onboard amenities"}</p>
          {!count && <p role="status">We found no further matches for this preference.</p>}
          {!count && mode === "luxury" && trip.budget && <button className={chip} onClick={expand}>Include yachts above my budget</button>}</>}
    </div>
    {visible.filter((_,i) => i % 3 === 0).map((first,i) => <div key={first.id}>
      {i > 0 && <h4 data-row={i * 3} tabIndex={-1} className="mb-3 font-display text-xl italic">More yachts that match your trip</h4>}
      <div className="grid gap-3 sm:grid-cols-3">
        {visible.slice(i * 3, i * 3 + 3).map((item,j) => card(item, i * 3 + j + 1))}
      </div>
    </div>)}
    <div className="space-y-3 rounded-xl border border-[#061625]/15 bg-white p-4 text-center">
      <p className="font-display text-xl italic" aria-live="polite">{complete ? "You’ve explored all the matching yachts we found for your trip." : "Would you like to explore more options?"}</p>
      {!!more && <button type="button" className="min-h-11 rounded-lg bg-[#061625] px-4 py-2 text-sm font-semibold text-white" onClick={append}>Show me {more} more {more === 1 ? "yacht" : "yachts"}</button>}
      <div className="flex flex-wrap justify-center gap-2">
        {mode !== "less" && reference && <button className={chip} onClick={() => refine("less")}>Something less expensive</button>}
        {mode !== "luxury" && <button className={chip} onClick={() => refine("luxury")}>Something more luxurious</button>}
        {!!count && <button className={chip} aria-expanded={compare} onClick={() => {
          track("concierge_compare_clicked", { count });
          if (selected.length < saved.length && saved.length >= 2) favourites();
          else setCompare(!compare);
        }}>Help me choose</button>}
        {!more && <><button className={chip} onClick={expert}>Talk to Andrea</button><button className={chip} onClick={adjust}>Adjust my preferences</button></>}
      </div>
      {compare && <div className="space-y-3 text-left text-sm">
        <h4 className="font-display text-xl italic">Compare your yachts</h4>
        {picking && <fieldset><legend>Choose up to three favourites</legend>
          {selected.map(m => <label key={m.id} className="block py-2">
            <input type="checkbox" checked={picked.includes(m.id)} disabled={comparison.length >= 3 && !picked.includes(m.id)}
              onChange={e => setPicked(e.target.checked ? [...picked, m.id] : picked.filter(id => id !== m.id))} /> {m.name}
          </label>)}
        </fieldset>}
        {comparison.map(m => <div key={m.id} className="border-t pt-3">
          <strong>{m.name}</strong>
          <p>{m.capacity} guests · {m.cabins ?? "Unconfirmed"} cabins</p>
          <p>{m.rate}</p>
          {m.amount && m.basis && <p>About {m.basis.split("|")[0]} {Math.round(m.amount / (7 * trip.guests!)).toLocaleString("en-US")} per guest per night</p>}
          <p>{m.highlights?.join(" · ")}</p>
          <p>{m.fitReason ?? m.reason}</p>
        </div>)}
        {comparison.length > 1 && comparison.every(m => m.amount && m.basis === comparison[0].basis) &&
          <p>For the lowest published rate in this group, consider {comparison.reduce((a,b) => a.amount! <= b.amount! ? a : b).name}.</p>}
        <button className={chip} disabled={!comparison.length} onClick={() => discuss(comparison)}>Discuss these yachts with Andrea</button>
        {!!saved.length && <button className={chip} onClick={favourites}>Send selected favourites for a proposal</button>}
      </div>}
    </div>
  </div>;
}
