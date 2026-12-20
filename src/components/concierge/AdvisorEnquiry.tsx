"use client";

import { CharterEnquiryForm } from "@/components/CharterEnquiryForm";
import { useEffect, useRef, useState } from "react";
import { MCC_BOOKINGS_EMAIL } from "@/lib/bookings-contact";
import { chatFrameUrl, existingChat, loadChatFrame, onAdvisor } from "@/lib/concierge/human-chat";
import type { Trip } from "@/lib/concierge/trip";
import { readSession } from "./session";
import { action, textLink } from "./Panel";

function BrokerChat({ onExternalChat }: { onExternalChat: () => void }) {
  const [state, setState] = useState<"idle" | "loading" | "open" | "offline">("idle");
  const frame = useRef<HTMLIFrameElement>(null);
  const active = state === "loading" || state === "open";

  useEffect(() => {
    if (state !== "loading") return;
    const timer = window.setTimeout(() => setState("offline"), 10_000);
    return () => window.clearTimeout(timer);
  }, [state]);

  function start() {
    const existing = existingChat();
    if (existing === "opened") return onExternalChat();
    setState(existing === "blocked" ? "offline" : "loading");
  }

  return <div className="relative space-y-2 rounded-xl border border-[#061625]/15 bg-white p-3 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="font-semibold">Chat with our charter team</h3>
      <button type="button" className={active ? textLink + " min-h-11" : action + " px-4"}
        onClick={active ? () => setState("idle") : start}>
        {active ? "Close chat and use form" : state === "offline" ? "Try chat again" : "Allow and open chat"}
      </button>
    </div>
    {!active && <p>Opening chat lets HubSpot use cookies and process your messages and browser information.
      Your Advisor answers and Favourites stay separate. You can also use the form below.</p>}
    <p role="status" className="empty:hidden">
      {state === "loading" && "Connecting to live chat… You can still use the form below."}
      {state === "offline" && "Live chat is unavailable. Please use the form below or give us a call."}
    </p>
    {active && <iframe ref={frame} title="Live chat with MCC" src={chatFrameUrl} referrerPolicy="no-referrer"
      className={"block h-[min(60dvh,520px)] min-h-80 w-full border-0 " +
        (state === "open" ? "" : "absolute left-0 top-0 pointer-events-none opacity-0")}
      tabIndex={state === "open" ? 0 : -1} aria-hidden={state !== "open"}
      onLoad={event => {
        const current = event.currentTarget;
        const failed = () => { if (frame.current === current) setState("offline"); };
        if (state !== "loading") return;
        try {
          loadChatFrame(current, () => {
            if (frame.current === current) setState("open");
          }, failed);
        } catch {
          failed();
        }
      }} />}
  </div>;
}

export default function AdvisorEnquiry({ trip, favourites, onExternalChat }: {
  trip: Trip; favourites?: { token: string; names: string[] }; onExternalChat?: () => void;
}) {
  const chat = !favourites && onExternalChat && onAdvisor();
  return <div className="space-y-3">
    {chat && <BrokerChat onExternalChat={onExternalChat} />}
    {!favourites && <p className="text-sm">{!chat && "Live chat is offline. "}Send your plans to our charter team or call{" "}
      <a className={textLink} href="tel:+17865201558">+1 786 520 1558</a>.</p>}
    <CharterEnquiryForm advisor={{ trip, email: readSession().email, favourites }} />
    <p className="break-words text-center text-sm">You can also email <a className={textLink} href={"mailto:" + MCC_BOOKINGS_EMAIL}>{MCC_BOOKINGS_EMAIL}</a>.</p>
  </div>;
}
