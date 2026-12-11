"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  metaConsentChanged, receiveMetaFrame, setMetaConsent, stopMetaIfDenied, trackMetaPageView,
} from "@/lib/meta-browser";
import {
  consentValue, isMetaAdArrival, META_CONSENT_ENTRY_ID, META_SITE_ORIGIN, type MetaConsent,
} from "@/lib/meta-tracking";

export function MetaAdvertising() {
  const path = usePathname();
  const search = useSearchParams();
  const [choice, setChoice] = useState<MetaConsent | null>();
  const [editing, setEditing] = useState(false);
  const [arrival, setArrival] = useState<{ path: string; slot: HTMLElement }>();
  const settings = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const publicPage = path && !/^\/(admin|api)(\/|$)/.test(path);
  const hasYachtActionBar = /^\/(charter-yachts|managed-yachts)\/[^/]+/.test(path);
  const showArrival = choice === null && !editing && arrival && arrival.path === path;

  useEffect(() => {
    if (location.origin !== META_SITE_ORIGIN && !["localhost", "127.0.0.1"].includes(location.hostname)) return;
    const entryUrl = new URL(location.href);
    const slot = document.getElementById(META_CONSENT_ENTRY_ID);
    if (slot && isMetaAdArrival(entryUrl)) setArrival({ path: entryUrl.pathname, slot });

    function refresh() {
      stopMetaIfDenied();
      setChoice(consentValue(document.cookie) ?? null);
    }
    function onStorage(event: StorageEvent) {
      if (event.key === metaConsentChanged) refresh();
    }
    window.addEventListener("message", receiveMetaFrame);
    window.addEventListener(metaConsentChanged, refresh);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    refresh();
    return () => {
      window.removeEventListener("message", receiveMetaFrame);
      window.removeEventListener(metaConsentChanged, refresh);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  useEffect(() => {
    if (publicPage && choice === "granted") trackMetaPageView(path);
  }, [publicPage, path, search, choice]);

  useEffect(() => {
    if (arrival && arrival.path !== path) setArrival(undefined);
  }, [arrival, path]);

  useEffect(() => {
    if (editing) heading.current?.focus();
  }, [editing]);

  function save(value: MetaConsent) {
    setMetaConsent(value);
    setEditing(false);
    setArrival(undefined);
    if (editing) settings.current?.focus();
  }

  if (!publicPage || choice === undefined) return null;

  const panel = (
    <section
      id="mcc-advertising-panel"
      aria-labelledby="mcc-advertising-title"
      className="bg-[#F8F7F4] px-4 py-2 text-left text-[#061625]"
    >
      <div className="mx-auto max-w-5xl sm:flex sm:items-center sm:justify-between sm:gap-4">
        <div>
          <h2 ref={heading} tabIndex={-1} id="mcc-advertising-title" className="text-sm font-semibold">Optional Meta advertising</h2>
          <p className="text-xs leading-5">
            Allow Meta cookies to measure ad visits and enquiries.{" "}
            <Link href="/privacy-policy#meta-advertising" className="underline underline-offset-2">Privacy policy</Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => save("denied")} className="min-h-11 rounded-md px-3 text-sm font-semibold underline focus-visible:outline focus-visible:outline-[#EE9739]">Decline</button>
          <button type="button" onClick={() => save("granted")} className="min-h-11 rounded-md px-3 text-sm font-semibold underline focus-visible:outline focus-visible:outline-[#EE9739]">Allow Meta advertising</button>
          {editing && (
            <button type="button" onClick={() => { setEditing(false); settings.current?.focus(); }} className="min-h-11 rounded-md px-3 text-sm underline focus-visible:outline focus-visible:outline-[#EE9739]">Close</button>
          )}
        </div>
      </div>
    </section>
  );

  return (
    <div
      id="advertising-preferences"
      className={`bg-[#061625] px-5 py-2 text-center text-white ${hasYachtActionBar ? "pb-[calc(4rem+env(safe-area-inset-bottom))]" : ""}`}
    >
      {showArrival && createPortal(
        <div className="bg-[#061625] pt-16 lg:pt-20">{panel}</div>,
        arrival.slot,
      )}
      <button
        ref={settings}
        type="button"
        aria-expanded={editing}
        aria-controls={editing ? "mcc-advertising-panel" : undefined}
        onClick={() => setEditing(true)}
        className="rounded px-3 py-2 text-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-[#EE9739]"
      >
        Advertising preferences
      </button>
      {editing && panel}
    </div>
  );
}
