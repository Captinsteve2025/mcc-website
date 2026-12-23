"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { offerTitleKey } from "@/lib/special-offers";
import type { CyaListedSpecial, SpecialOffer } from "@/lib/special-offers";

const filterClass = "mt-1 h-10 w-full rounded-md border border-[#061625]/30 bg-white px-3";

export function CyaSpecialsBrowser({ savedOffers, onChoose, onManual }: {
  savedOffers: SpecialOffer[];
  onChoose: (special: CyaListedSpecial, saved?: SpecialOffer) => void;
  onManual: () => void;
}) {
  const [specials, setSpecials] = useState<CyaListedSpecial[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [area, setArea] = useState("");
  const [timing, setTiming] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(attempt ? "/api/admin/special-offers/cya?refresh=1" : "/api/admin/special-offers/cya", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.status === 403) {
          setError("Staff access expired. Log in again to browse CYA specials.");
          return;
        }
        if (!response.ok) throw new Error();
        const result: CyaListedSpecial[] = await response.json();
        if (!controller.signal.aborted) setSpecials(result);
      } catch {
        if (!controller.signal.aborted) setError("CYA specials could not be loaded. Try again or enter an offer manually.");
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  const areas = [...new Set(specials?.flatMap(special => special.areas))].sort((a, b) => a.localeCompare(b));
  const query = search.trim().toLowerCase();
  const visible = specials?.filter(special =>
    (!area || special.areas.includes(area))
    && (!timing || special.timing === timing)
    && [special.yachtName, special.title, special.yachtId].some(value => value.toLowerCase().includes(query)),
  );

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold" id="cya-specials">CYA specials</h2>
        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={!specials && !error} onClick={() => {
            setError("");
            setSpecials(null);
            setArea(""); setSearch(""); setTiming("");
            setAttempt(current => current + 1);
          }}>Refresh from CYA</Button>
          <Button type="button" variant="outline" onClick={onManual}>Enter manually</Button>
        </div>
      </div>
      <p className="mb-4 text-sm text-[#061625]/75">Refresh updates this list only. Select an offer to review its terms and dates before saving.</p>
      <div className="sr-only" aria-live="polite">
        {attempt > 0 && specials && "CYA list refreshed."}
      </div>
      {error ? (
        <div className="space-y-3">
          <p role="alert" className="text-sm">{error}</p>
          <Button type="button" variant="outline" onClick={() => {
            setError("");
            setAttempt(current => current + 1);
          }}>Retry CYA</Button>
        </div>
      ) : !visible ? <p role="status" className="text-sm">Loading CYA specials…</p> : (
        <>
          <div className="grid gap-3 text-sm font-medium sm:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <label className="min-w-0 sm:col-span-2 xl:col-span-1">Search specials
              <Input className="mt-1" type="search" placeholder="Yacht or offer name" value={search} onChange={event => setSearch(event.target.value)} />
            </label>
            <div className="min-w-0">
              <label htmlFor="cya-specials-area">Cruising area</label>
              <select id="cya-specials-area" className={filterClass} value={area} onChange={event => setArea(event.target.value)}>
                <option value="">All cruising areas</option>
                {areas.map(name => <option key={name}>{name}</option>)}
              </select>
            </div>
            <div className="min-w-0">
              <label htmlFor="cya-specials-timing">Timing</label>
              <select id="cya-specials-timing" className={filterClass} value={timing} onChange={event => setTiming(event.target.value)}>
                <option value="">Active and upcoming</option>
                <option value="active">Active</option>
                <option value="upcoming">Upcoming</option>
              </select>
            </div>
          </div>
          <p role="status" className="mt-4 text-sm text-[#061625]/75">
            {visible.length ? `${visible.length} ${visible.length === 1 ? "special" : "specials"}` : "No specials match these filters."}
          </p>
          <ul className="mt-2 divide-y divide-[#061625]/10">
            {visible.map((special, index) => {
              const saved = special.id ? savedOffers.find(offer =>
                offer.yacht_id === special.yachtId && offer.cya_special_id === special.id,
              ) : undefined;
              const title = offerTitleKey(special.title);
              const similar = title && (savedOffers.some(offer => offer.yacht_id === special.yachtId &&
                offerTitleKey(offer.headline) === title && offer !== saved) ||
                specials?.some(other => other !== special && other.yachtId === special.yachtId && offerTitleKey(other.title) === title));
              const action = saved ? "Edit saved offer" : "Select offer";
              return (
                <li key={JSON.stringify([special.yachtId, special.id ?? index])} className="flex flex-wrap items-start justify-between gap-3 py-4">
                  <div className="min-w-0 flex-1 basis-52 break-words text-sm">
                    <h3 className="text-base font-semibold">{special.yachtName}</h3>
                    {saved && <p className="font-semibold">Already imported · {saved.status === "withdrawn" ? "archived" : saved.status}</p>}
                    {similar && <p className="my-2 rounded border-l-4 border-[#EE9739] bg-[#F8F7F4] p-2">
                      Possible duplicate. Compare the dates and terms before importing.
                    </p>}
                    {special.title && <p>{special.title}</p>}
                    <p className="text-[#061625]/75">{special.areas.join(" · ")}</p>
                    <p className="mt-1 text-[#061625]/75">
                      {special.timing === "active" ? "Active" : "Upcoming"} · CYA dates {special.start}{special.end && ` to ${special.end}`}
                    </p>
                  </div>
                  <Button
                    type="button" variant="outline"
                    aria-label={`${action} for ${special.yachtName}${special.title ? `, ${special.title}` : ""}, CYA start ${special.start}`}
                    onClick={() => {
                      if (!saved && similar && !window.confirm("A similar offer exists for this yacht. Start a separate draft?")) return;
                      onChoose(special, saved);
                    }}
                  >
                    {action}
                  </Button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
