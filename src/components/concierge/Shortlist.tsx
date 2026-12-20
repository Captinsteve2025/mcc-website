"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { yachtHref, type Match, type Trip } from "@/lib/concierge/trip";
import { FavouriteHeart } from "./FavouriteControls";
import { chip, textLink } from "./Panel";

type Listing = { id: string; yacht: Match | null; unavailable?: boolean };
export type Selection = { rows: Listing[]; shortlist: string | null; share: string | null };

export async function loadSelection(body: string, signal?: AbortSignal): Promise<Selection> {
  const response = await fetch("/api/charter-concierge/favourites", {
    method: "POST", headers: { "Content-Type": "application/json" }, body, signal,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "We couldn’t check these yachts.");
  return result;
}

export function useSelection(body: string) {
  const [state, setState] = useState<{ key: string; data?: Selection; error?: string }>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!body) return;
    const controller = new AbortController();
    setState(undefined);
    loadSelection(body, controller.signal).then(data => {
      if (!controller.signal.aborted) setState({ key: body, data });
    }).catch(error => {
      if (!controller.signal.aborted) setState({ key: body, error: error instanceof TypeError || error instanceof SyntaxError
        ? "We couldn’t connect to the catalogue." : error.message });
    });
    return () => controller.abort();
  }, [body, attempt]);
  return { ...(state?.key === body ? state : {}), retry: () => retry(value => value + 1) };
}

export function Photo({ yacht }: { yacht: Match }) {
  return <div className="aspect-[16/10] overflow-hidden rounded-lg bg-[#061625]/10">
    {yacht.image ? <YachtPhoto src={yacht.image} alt={yacht.name} /> :
      <span className="grid h-full place-content-center text-center text-xs">Photo unavailable</span>}
  </div>;
}

function rate(yacht: Match) {
  return <>
    {yacht.rate}
    {yacht.rateTerms?.apa != null && <p>Plus {yacht.rateTerms.apa}% APA</p>}
    {!!yacht.rateTerms?.notes.length && <details className="mt-1">
      <summary className={textLink + " cursor-pointer"}>Published terms</summary>
      {yacht.rateTerms.notes.map((note, index) => <p key={index} className="mt-2 whitespace-pre-line">{note}</p>)}
    </details>}
  </>;
}

const features: [string, (yacht: Match) => ReactNode][] = [
  ["Yacht type", yacht => yacht.yachtType],
  ["Guest capacity", yacht => yacht.capacity],
  ["Guest cabins", yacht => yacht.cabins],
  ["Cruising areas", yacht => yacht.areas.join(", ") || null],
  ["Indicative weekly rate", rate],
  ["Accommodation & fit", yacht => yacht.reason],
];

export function Comparison({ yachts, trip }: { yachts: Match[]; trip?: Trip }) {
  return <>
    <p className="text-sm">Rates are illustrative. MCC must confirm your dates, cruising area, inclusions and final price.</p>
    {yachts.length > 2 && <p className="text-xs">Scroll sideways to compare all {yachts.length} yachts.</p>}
    <div role="region" aria-label="Yacht comparison" tabIndex={0} className="overflow-x-auto rounded-xl border border-[#061625]/15 bg-white focus-visible:outline-[#D85F2D]">
      <table className="w-full table-fixed border-collapse text-left text-sm [overflow-wrap:anywhere]" style={{ minWidth: 148 * yachts.length }}>
        <caption className="sr-only">Compare selected yachts</caption>
        <thead><tr>
          {yachts.map(yacht => <th key={yacht.id} scope="col" className="relative border-r p-2 align-top font-normal sm:p-3">
            <Photo yacht={yacht} />
            {trip && <FavouriteHeart overlay id={yacht.id} name={yacht.name} entryPoint="advisor" />}
            <Link className={textLink + " mt-2 inline-flex min-h-11 items-center font-display text-lg italic"} prefetch={false} href={yachtHref(yacht.id, trip)}>{yacht.name}</Link>
          </th>)}
        </tr></thead>
        <tbody>{features.map(([label, render]) => <tr key={label}>
          {yachts.map(yacht => <td className="border-r border-t p-2 align-top sm:p-3" key={yacht.id}>
            <span className="mb-1 block text-xs font-semibold text-[#061625]/70">{label}</span>
            {render(yacht) ?? "To confirm"}
          </td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </>;
}

export function SharedShortlist() {
  const [body, setBody] = useState("");
  useEffect(() => {
    const read = () => setBody(JSON.stringify({ share: window.location.hash.slice(1, 602) }));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const { data, error, retry } = useSelection(body);
  const yachts = data?.rows.flatMap(row => row.yacht ? [row.yacht] : []) ?? [];
  return <div className="space-y-4">
    {!data && !error && <p role="status">Checking current yacht details…</p>}
    {error && <p role="alert">{error}</p>}
    {data && yachts.length !== data.rows.length && <p role="status">Some listings are no longer published or could not be checked.</p>}
    {(error || data?.rows.some(row => row.unavailable)) && <button className={chip} onClick={retry}>Try again</button>}
    {!!yachts.length && <Comparison yachts={yachts} />}
  </div>;
}
