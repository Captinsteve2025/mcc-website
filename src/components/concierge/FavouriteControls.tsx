"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { advisorPath, favouriteKey, favouriteLimit } from "@/lib/concierge/favourites";
import { pushMccEvent, type TrackingEntry } from "@/lib/mcc-tracking";

const storageKey = "mcc-favourites-v1";
const empty: string[] = [];
let keys = empty;
let ready = false;
let temporary = false;
const listeners = new Set<() => void>();

function restore() {
  ready = true;
  try {
    const raw = localStorage.getItem(storageKey);
    const stored: unknown = raw && raw.length <= 4096 ? JSON.parse(raw) : [];
    keys = Array.isArray(stored)
      ? [...new Set(stored.filter((key): key is string => typeof key === "string" && /^cya:[a-f0-9]{24}$/i.test(key))
        .map(key => key.toLowerCase()))].slice(0, favouriteLimit)
      : empty;
  } catch (error) {
    if (!(error instanceof SyntaxError)) temporary = true;
    keys = empty;
  }
}

function sync(event: StorageEvent) {
  if (event.key !== null && event.key !== storageKey) return;
  restore();
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  if (!listeners.size) {
    if (!temporary) restore();
    window.addEventListener("storage", sync);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", sync);
  };
}

export function useFavourites() {
  return useSyncExternalStore(subscribe, () => keys, () => empty);
}

function toggle(key: string, entryPoint: TrackingEntry) {
  if (!ready) restore();
  const remove = keys.includes(key);
  if (!remove && keys.length >= favouriteLimit) return false;
  keys = remove ? keys.filter(id => id !== key) : [...keys, key];
  try {
    localStorage.setItem(storageKey, JSON.stringify(keys));
    temporary = false;
  } catch {
    temporary = true;
  }
  listeners.forEach(listener => listener());
  pushMccEvent(remove ? "mcc_advisor_favourite_removed" : "mcc_advisor_favourite_added",
    { entryPoint, yachtId: key.slice(4) }, crypto.randomUUID());
  return true;
}

export function FavouriteHeart({ id, name, entryPoint = "catalogue", overlay = false }: {
  id: unknown; name: string; entryPoint?: TrackingEntry; overlay?: boolean;
}) {
  const key = favouriteKey(id);
  const saved = useFavourites().includes(key ?? "");
  const [warning, setWarning] = useState("");
  useEffect(() => {
    if (!warning) return;
    const timer = window.setTimeout(() => setWarning(""), 5000);
    return () => window.clearTimeout(timer);
  }, [warning]);
  if (!key) return null;
  return (
    <span className={overlay ? "absolute right-2 top-2 z-10" : "relative inline-flex"}>
      <button type="button" aria-pressed={saved} aria-label={saved ? "Remove " + name + " from Favourites" : "Save " + name + " to Favourites"}
        className="grid size-11 place-items-center rounded-full bg-white text-[#061625] shadow-md ring-1 ring-[#061625]/10 hover:bg-[#F8F7F4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE9739]"
        onClick={() => {
          const updated = toggle(key, entryPoint);
          setWarning(!updated ? "You can save six yachts. Remove one to make room." : temporary ? "Saved for this visit only. Browser storage is off." : "");
        }}>
        <Heart aria-hidden="true" className={"size-5 " + (saved ? "fill-[#EE9739]" : "")} />
      </button>
      {warning && <span role="status" className={"absolute top-12 z-20 w-44 rounded-lg bg-[#061625] p-2 text-xs text-white " + (overlay ? "right-0" : "left-0")}>{warning}</span>}
    </span>
  );
}

export function FavouriteCount() {
  const count = useFavourites().length;
  return <>
    <Heart aria-hidden="true" className={"size-[18px] shrink-0 " + (count ? "fill-[#EE9739]" : "")} />
    <span aria-live="polite" aria-atomic="true">Favourites <span className="ml-1 inline-grid min-w-5 place-items-center rounded-full bg-[#EE9739] px-1 text-xs leading-5 text-[#061625]">{count}</span></span>
  </>;
}

export function FavouritesLink({ detailId }: { detailId?: string }) {
  useEffect(() => {
    if (detailId) pushMccEvent("mcc_advisor_detail_opened", { entryPoint: "yacht_detail", yachtId: detailId }, detailId);
  }, [detailId]);
  return (
    <Link prefetch={false} href={advisorPath + "#favourites"}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-current px-4 text-sm font-medium hover:underline focus-visible:outline-[#EE9739]">
      <FavouriteCount />
    </Link>
  );
}

export function YachtFavourites({ id, name }: { id: string; name: string }) {
  return <div className="mt-4 flex flex-wrap items-center gap-3">
    <FavouriteHeart id={id} name={name} entryPoint="yacht_detail" />
    <FavouritesLink detailId={id} />
  </div>;
}
