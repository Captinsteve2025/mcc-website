"use client";

import { CharterEnquiryForm } from "@/components/CharterEnquiryForm";
import { ArrowLeft, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { MCC_BOOKINGS_EMAIL } from "@/lib/bookings-contact";
import { chatFrameUrl, existingChat, loadChatFrame, onAdvisor } from "@/lib/concierge/human-chat";
import { pushMccEvent } from "@/lib/mcc-tracking";
import type { Match, Trip } from "@/lib/concierge/trip";
import { readSession } from "./session";
import { action, textLink } from "./Panel";

const outline = "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#061625]/40 bg-white px-4 py-2 text-sm font-semibold text-[#061625] hover:border-[#D85F2D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D85F2D]";

function BrokerChat({ onExternalChat }: { onExternalChat: () => void }) {
  const [state, setState] = useState<"idle" | "loading" | "open" | "offline">("idle");
  const [attemptNumber, setAttemptNumber] = useState(0);
  const [progress, setProgress] = useState(0);
  const [slow, setSlow] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const consentId = useId();
  const active = state === "loading" || state === "open";
  const permitted = onAdvisor();

  useEffect(() => {
    if (state !== "loading") return;
    const hint = window.setTimeout(() => setSlow(true), 15_000);
    const timer = window.setTimeout(() => setState(s => s === "loading" ? "offline" : s), 90_000);
    return () => {
      window.clearTimeout(hint);
      window.clearTimeout(timer);
    };
  }, [state, attemptNumber]);

  // A slow network can take more than 30s across multiple successful stages.
  useEffect(() => {
    if (state !== "loading") return;
    const idle = window.setTimeout(() => setState(s => s === "loading" ? "offline" : s), 30_000);
    return () => window.clearTimeout(idle);
  }, [state, attemptNumber, progress]);

  function start() {
    if (!permitted) return;
    pushMccEvent("mcc_advisor_chat_clicked", { entryPoint: "advisor" }, crypto.randomUUID());
    const existing = existingChat();
    if (existing === "opened") return onExternalChat();
    // A visitor retry replaces the frame and resets both timers. Old callbacks
    // are guarded by frame identity, including after closing the drawer.
    setSlow(false);
    setAttemptNumber(n => n + 1);
    setState(existing === "blocked" ? "offline" : "loading");
  }

  return <section aria-label="Live chat" className="relative space-y-1.5 rounded-2xl border border-[#061625]/15 bg-white p-3 sm:space-y-3 sm:p-6">
    {!active && <>
      <div className="flex items-center gap-3">
        <span className="block size-[76px] shrink-0 overflow-hidden rounded-full sm:size-24">
          <Image src="/images/advisor/andrea-gonzalez.webp" alt="" width={96} height={96} unoptimized
            className="size-full origin-top scale-150 object-cover object-top" />
        </span>
        <div className="min-w-0">
          <p className="font-semibold">Andrea Gonzalez</p>
          <p className="text-sm">CYBA Charter Broker | Co-Founder, MCC</p>
          <p className="text-sm text-[#061625]/75">Tortola, British Virgin Islands</p>
        </div>
      </div>
      <h3 className="font-display text-xl italic sm:text-2xl">Speak to a local charter expert</h3>
      <p className="text-sm leading-[1.35] sm:leading-5">Planning a yacht charter in the British Virgin Islands? Whether you have questions about yachts, itineraries, availability or charter costs, we're here to help.</p>
    </>}
    <button type="button" aria-describedby={!active ? consentId : undefined} disabled={!permitted}
      className={active ? outline : action + " w-full gap-2"}
      onClick={active ? () => setState("idle") : start}>
      {!active && <MessageCircle className="size-4 shrink-0" aria-hidden="true" />}
      {active ? "Close chat" : state === "offline" ? "Try chat again" : "Start a live chat"}
    </button>
    {!active && <p id={consentId} className="text-xs leading-4 sm:leading-relaxed text-[#061625]/80">
      Starting a chat allows HubSpot to use chat cookies and process your messages and browser information.{" "}
      <Link href="/privacy-policy" target="_blank" rel="noopener noreferrer" className={textLink}>View our Privacy Policy<span className="sr-only"> (opens in a new tab)</span></Link>.
    </p>}
    {!permitted && <p className="text-xs">Live chat is offline on this preview. You can review the proposal option below.</p>}
    <p role="status" className="text-sm empty:hidden">
      {state === "loading" && "Connecting you to our charter team…"}
      {state === "offline" && "Live chat is unavailable. You can request a proposal or give us a call instead."}
    </p>
    {state === "loading" && slow && <button type="button" className={outline} onClick={start}>
      Restart connection
    </button>}
    {active && <iframe key={attemptNumber} ref={frame} title="Live chat with MCC" src={chatFrameUrl} referrerPolicy="no-referrer"
      className={"block h-[min(60dvh,520px)] min-h-80 w-full border-0 " +
        (state === "open" ? "" : "absolute left-0 top-0 pointer-events-none opacity-0")}
      tabIndex={state === "open" ? 0 : -1} aria-hidden={state !== "open"}
      onLoad={event => {
        const current = event.currentTarget;
        const failed = () => { if (frame.current === current) setState("offline"); };
        if (state !== "loading") return;
        const attempt = crypto.randomUUID();
        try {
          loadChatFrame(current, () => {
            if (frame.current === current) {
              setState("open");
              pushMccEvent("mcc_advisor_chat_opened", { entryPoint: "advisor" }, attempt);
            }
          }, failed, () => {
            if (frame.current === current) pushMccEvent("mcc_advisor_chat_started", { entryPoint: "advisor" }, attempt);
          }, () => {
            if (frame.current === current) setProgress(n => n + 1);
          });
        } catch {
          failed();
        }
      }} />}
  </section>;
}

export default function AdvisorEnquiry({ trip, favourites, onExternalChat, discussion, sample }: {
  sample?: boolean; discussion?: Match[]; trip: Trip; favourites?: { token: string; names: string[] }; onExternalChat?: () => void;
}) {
  const [proposal, setProposal] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const proposalButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const [verified, setVerified] = useState<typeof favourites>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (sample || !discussion?.length) return;
    const controller = new AbortController();
    const ids = discussion.map(m => "cya:" + m.id.toLowerCase());
    import("./Shortlist").then(({ loadSelection }) =>
      loadSelection(JSON.stringify({ ids, trip }), controller.signal)
    ).then(result => {
      if (controller.signal.aborted) return;
      if (!result.shortlist || result.rows.length !== ids.length ||
        !result.rows.every((row,i) => row.yacht?.id === discussion[i].id)) throw new Error();
      setVerified({ token: result.shortlist, names: discussion.map(m => m.name) });
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [discussion, trip, sample]);
  const context = !!discussion?.length && <div className="rounded-lg bg-white p-3 text-sm">
    <strong>Your selection</strong><p>{discussion.map(m => m.name).join(" · ")}</p>
    <p>{sample ? "Preview only. Sample yachts cannot be submitted for a proposal." : verified ? "Included in your proposal request. For live chat, mention these names to Andrea." :
      failed ? "We couldn’t attach these yachts. Please include their names in your message." : "Checking your selection…"}</p>
  </div>;
  const contactChoice = !favourites && !!onExternalChat;

  function openProposal() {
    setHasOpened(true);
    setProposal(true);
    pushMccEvent("mcc_advisor_enquiry_started", { entryPoint: "advisor" }, crypto.randomUUID());
  }

  useEffect(() => {
    if (!hasOpened) return;
    if (proposal) backButton.current?.focus();
    else proposalButton.current?.focus();
  }, [proposal, hasOpened]);

  // Only the standalone BVI Advisor gets the redesigned contact choices;
  // leave other concierge and selected Favourites enquiry flows as before.
  if (!contactChoice) return <div className="space-y-3">{context}
    {!favourites && <p className="text-sm">Live chat is offline. Send your plans to our charter team or call{" "}
      <a className={textLink} href="tel:+17865201558">+1 786 520 1558</a>.</p>}
    <CharterEnquiryForm advisor={{ trip, email: readSession().email, favourites: favourites ?? verified }} />
    <p className="break-words text-center text-sm">You can also email <a className={textLink} href={"mailto:" + MCC_BOOKINGS_EMAIL}>{MCC_BOOKINGS_EMAIL}</a>.</p>
  </div>;

  return <div className="space-y-2 sm:space-y-3">{context}
    {contactChoice && !proposal && <>
      <BrokerChat onExternalChat={onExternalChat} />
      <section aria-label="Charter proposal" className="space-y-1.5 border-t border-[#061625]/15 pt-2 sm:space-y-3 sm:pt-4">
        <h3 className="font-display text-xl italic sm:text-2xl">Prefer a personalised charter proposal?</h3>
        <p className="text-sm">Tell us a little about your plans and our charter team will recommend suitable yachts for your vacation.</p>
        <button ref={proposalButton} type="button" className={outline} onClick={openProposal}>Request a charter proposal</button>
      </section>
    </>}
    {contactChoice && proposal && <button ref={backButton} type="button" className={textLink + " inline-flex min-h-11 items-center gap-2 text-sm"} onClick={() => setProposal(false)}>
      <ArrowLeft aria-hidden="true" className="size-4" /> Back to contact options
    </button>}
    {(!contactChoice || hasOpened) && <div hidden={contactChoice && !proposal}>
      <CharterEnquiryForm advisor={{ trip, email: readSession().email, favourites: favourites ?? verified }} />
    </div>}
    {!favourites && <p className="text-sm">Call our charter team on{" "}
      <a className={textLink} href="tel:+17865201558">+1 786 520 1558</a>.</p>}
    <p className="break-words text-sm">You can also email <a className={textLink} href={"mailto:" + MCC_BOOKINGS_EMAIL}>{MCC_BOOKINGS_EMAIL}</a>.</p>
  </div>;
}
