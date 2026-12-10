"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  metaConsentChanged, receiveMetaFrame, setMetaConsent, stopMetaIfDenied, trackMetaPageView,
} from "@/lib/meta-browser";
import { consentValue, META_SITE_ORIGIN, type MetaConsent } from "@/lib/meta-tracking";

export function MetaAdvertising() {
  const path = usePathname();
  const search = useSearchParams();
  const [choice, setChoice] = useState<MetaConsent | null>();
  const [editing, setEditing] = useState(false);
  const settings = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const publicPage = path && !/^\/(admin|api)(\/|$)/.test(path);
  const visible = Boolean(publicPage && (choice === null || editing));

  useEffect(() => {
    if (location.origin !== META_SITE_ORIGIN && !["localhost", "127.0.0.1"].includes(location.hostname)) return;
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
    if (editing) heading.current?.focus();
  }, [editing]);

  function save(value: MetaConsent) {
    setMetaConsent(value);
    setEditing(false);
    settings.current?.focus();
  }

  if (!publicPage || choice === undefined) return null;

  return (
    <div id="advertising-preferences" className="bg-[#061625] px-5 py-2 text-center text-white">
      <button
        ref={settings}
        type="button"
        aria-expanded={visible}
        aria-controls={visible ? "mcc-advertising-panel" : undefined}
        onClick={() => setEditing(true)}
        className="rounded px-3 py-2 text-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-[#EE9739]"
      >
        Advertising preferences
      </button>
      {visible && (
        <section
          id="mcc-advertising-panel"
          aria-labelledby="mcc-advertising-title"
          className="fixed inset-x-3 bottom-3 z-50 mx-auto max-h-[85vh] max-w-lg overflow-y-auto rounded-xl border border-[#061625]/15 bg-white p-5 text-left text-[#061625] shadow-xl sm:inset-x-auto sm:bottom-5 sm:left-5"
        >
          <h2 ref={heading} tabIndex={-1} id="mcc-advertising-title" className="text-base font-semibold">Optional Meta advertising</h2>
          <p className="mt-2 text-sm leading-relaxed">
            Allow Meta cookies and measurement to help us understand which Facebook and Instagram ads lead to charter enquiries.
            You can change your choice at any time. <Link href="/privacy-policy#meta-advertising" className="underline underline-offset-4">Privacy policy</Link>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => save("denied")} className="rounded-md border border-[#061625] px-3 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-[#EE9739]">Decline</button>
            <button type="button" onClick={() => save("granted")} className="rounded-md border border-[#061625] px-3 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-[#EE9739]">Allow Meta advertising</button>
            {editing && choice && <button type="button" onClick={() => { setEditing(false); settings.current?.focus(); }} className="rounded-md px-3 py-2 text-sm underline focus-visible:outline focus-visible:outline-[#EE9739]">Close</button>}
          </div>
        </section>
      )}
    </div>
  );
}
