"use client";

import { trackMetaLead } from "@/lib/meta-browser";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Minus, Plus } from "lucide-react";
import { charterSubmissionContext } from "@/lib/charter-attribution";
import { useFormAnalytics } from "@/lib/form-analytics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import styles from "./sail-stay.module.css";

const splits = ["4 Nights Yacht + 3 Nights Villa", "3 Nights Yacht + 4 Nights Villa", "Custom / Not Sure"];
const groups = ["Couples", "Family with Kids", "Other Group"];
const radioPill = "relative flex min-h-11 cursor-pointer items-center rounded-full border border-[#061625]/25 px-4 py-2 text-sm font-semibold transition-colors hover:border-[#D85F2D] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#D85F2D] has-[:checked]:border-[#061625] has-[:checked]:bg-[#061625] has-[:checked]:text-white";
const field = "grid gap-1.5 text-sm font-medium";
const action = "min-h-11 rounded-full text-[#061625]";
type Status = "idle" | "sending" | "saved" | "email-pending" | "error";

const dateLabel = new Intl.DateTimeFormat("en", { timeZone: "UTC", month: "long", year: "numeric" });
const seasons = ["Winter", "Spring", "Summer", "Fall"];

export function SailStayEnquiry({ year, month, interest }: { year: number; month: number; interest?: string }) {
  const analytics = useFormAnalytics("sail_and_stay");
  const months = Array.from({ length: 18 }, (_, index) => dateLabel.format(new Date(Date.UTC(year, month + index, 1))));
  const firstSeason = Math.floor((month + 1) / 3);
  const seasonLabels = Array.from({ length: 6 }, (_, index) => {
    const season = firstSeason + index;
    const start = dateLabel.format(new Date(Date.UTC(year, season * 3 - 1, 1)));
    const end = dateLabel.format(new Date(Date.UTC(year, season * 3 + 1, 1)));
    return `${seasons[season % 4]} (${start}–${end})`;
  });
  const [step, setStep] = useState(1);
  const [split, setSplit] = useState(splits[0]);
  const [timing, setTiming] = useState("flexible");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [target, setTarget] = useState("Flexible dates");
  const [guests, setGuests] = useState(6);
  const [group, setGroup] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const attempt = useRef<{ body: string; id: string }>();
  const sending = useRef(false);
  const panel = useRef<HTMLHeadingElement>(null);
  const exact = timing === "exact";
  const locked = status === "sending" || status === "email-pending";

  function goTo(next: number) {
    setStep(next);
    setStatus("idle");
    requestAnimationFrame(() => panel.current?.focus());
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 1) {
      analytics.record("contact_step");
      goTo(2);
      return;
    }
    if (sending.current || status === "saved") return;

    const retryingNotification = status === "email-pending";
    if (!retryingNotification) {
      const details = [
        "Preferred split: " + split,
        "Group: " + (group || "Not specified"),
        "Reply preference: " + (whatsapp ? "WhatsApp" : "Email"),
        ...(interest ? ["Interested in: " + interest] : []),
      ].join("\n");
      const body = JSON.stringify({
        ...charterSubmissionContext(),
        cruising_area: "british-virgin-islands",
        yacht_slug: "sail-stay-bvi",
        yacht_name: "BVI Sail & Stay (yacht and villa to be matched)",
        full_name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        preferred_dates: exact ? start + " to " + end : target,
        flexible_dates: !exact,
        guest_count: guests,
        additional_requests: details,
        privacy_consent: true,
        lead_source: "BVI Sail & Stay",
      });
      if (attempt.current?.body !== body) attempt.current = { body, id: crypto.randomUUID() };
    }

    const submission = attempt.current;
    if (!submission) return;
    sending.current = true;
    setStatus("sending");
    if (!retryingNotification) analytics.record("submitted");
    try {
      const res = await fetch("/api/yacht-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...JSON.parse(submission.body), client_request_id: submission.id }),
      });
      const data = await res.json();
      if (res.ok && data.saved === true) {
        trackMetaLead(data.metaEventId);
        if (!retryingNotification) analytics.record("accepted");
        setStatus(data.emailPending === true ? "email-pending" : "saved");
      } else {
        if (!retryingNotification) analytics.record("failed");
        setStatus(retryingNotification ? "email-pending" : "error");
      }
    } catch {
      if (!retryingNotification) analytics.record("failed");
      setStatus(retryingNotification ? "email-pending" : "error");
    } finally {
      sending.current = false;
    }
  }

  if (status === "saved") {
    return (
      <div className="rounded-2xl bg-white p-6 text-[#061625] sm:p-8" role="status">
        <h3 className="font-display text-2xl font-normal italic">Your request is in</h3>
        <p className="mt-2">Our charter team will review your trip and follow up with yacht and villa options.</p>
        <p className="mt-3 break-words text-sm">Reference {attempt.current?.id}</p>
      </div>
    );
  }

  return (
    <form ref={analytics.formRef} onFocus={analytics.onFocus} method="post" action="/api/yacht-enquiries" aria-label="Sail and Stay enquiry" aria-busy={status === "sending"} className="rounded-2xl bg-white p-5 text-[#061625] shadow-sm sm:p-8" onSubmit={submit}>
      <p className={styles.eyebrow}>Step {step} of 2</p>
      <h3 ref={panel} tabIndex={-1} className="mt-2 rounded font-display text-2xl font-normal italic focus-visible:outline-[#D85F2D] sm:text-3xl">
        {step === 1 ? "Your Trip Shape" : "Where Should We Send Your Options?"}
      </h3>
      {interest && (
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-[#F8F7F4] px-4 py-3 text-sm">
          <span>Asking about <strong>{interest}</strong></span>
          {!locked && <Link href="/sail-stay-bvi#lets-start-planning" scroll={false} className="rounded underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D85F2D]">Clear selection</Link>}
        </p>
      )}
      {step === 1 ? (
        <div className="mt-6 space-y-5">
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Preferred split</legend>
            <div className="flex flex-wrap gap-2">
              {splits.map(option => <label key={option} className={radioPill}><input className="sr-only" type="radio" name="split" checked={split === option} onChange={() => setSplit(option)} />{option}</label>)}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">When are you thinking?</legend>
            <div className="flex flex-wrap gap-2">
              <label className={radioPill}><input className="sr-only" type="radio" name="timing" checked={exact} onChange={() => setTiming("exact")} />Exact Dates</label>
              <label className={radioPill}><input className="sr-only" type="radio" name="timing" checked={!exact} onChange={() => setTiming("flexible")} />Target Month / Season</label>
            </div>
            {exact ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={field}>Start date<Input type="date" value={start} onChange={e => setStart(e.target.value)} max={end || undefined} required /></label>
                <label className={field}>End date<Input type="date" value={end} onChange={e => setEnd(e.target.value)} min={start || undefined} required /></label>
              </div>
            ) : (
              <label className={`mt-3 sm:max-w-sm ${field}`}>
                Target month or season (optional)
                <select className="min-h-11 w-full rounded-md border border-[#061625]/25 bg-white px-3 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D85F2D]" value={target} onChange={e => setTarget(e.target.value)}>
                  <option>Flexible dates</option>
                  <optgroup label="Months">{months.map(label => <option key={label}>{label}</option>)}</optgroup>
                  <optgroup label="Seasons">{seasonLabels.map(label => <option key={label}>{label}</option>)}</optgroup>
                </select>
              </label>
            )}
          </fieldset>
          <div className="grid gap-4 border-t border-[#061625]/10 pt-4 sm:grid-cols-[auto_1fr] sm:gap-7">
            <div>
              <p id="sail-stay-guests" className="mb-2 text-sm font-semibold">Group size</p>
              <div role="group" aria-labelledby="sail-stay-guests" className="inline-flex items-center gap-3">
                <Button variant="outline" size="icon" type="button" className="size-11 rounded-full" aria-label="Remove one guest" onClick={() => setGuests(guests - 1)} disabled={guests === 1}><Minus /></Button>
                <output aria-live="polite" className="min-w-12 text-center text-sm font-semibold">{guests} {guests === 1 ? "guest" : "guests"}</output>
                <Button variant="outline" size="icon" type="button" className="size-11 rounded-full" aria-label="Add one guest" onClick={() => setGuests(guests + 1)} disabled={guests === 100}><Plus /></Button>
              </div>
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Who’s traveling? (optional)</legend>
              <div className="flex flex-wrap gap-2">{groups.map(option => <label key={option} className={radioPill}><input className="sr-only" type="radio" name="group" checked={group === option} onChange={() => setGroup(option)} />{option}</label>)}</div>
            </fieldset>
          </div>
          <Button type="submit" className={action}>Continue <ArrowRight aria-hidden="true" /></Button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <p className="rounded-xl bg-[#F8F7F4] px-4 py-3 text-sm">{split} · {exact ? start + " to " + end : target} · {guests} {guests === 1 ? "guest" : "guests"}</p>
          <fieldset disabled={locked} className="grid gap-3 sm:grid-cols-2">
            <label className={field}>Full Name<Input name="name" autoComplete="name" maxLength={120} required value={name} onChange={e => setName(e.target.value)} /></label>
            <label className={field}>Email Address<Input name="email" type="email" autoComplete="email" maxLength={254} required value={email} onChange={e => setEmail(e.target.value)} /></label>
            <label className={`sm:col-span-2 ${field}`}>WhatsApp / Phone {whatsapp ? "(required for WhatsApp)" : "(optional)"}<Input name="phone" type="tel" autoComplete="tel" minLength={5} maxLength={40} required={whatsapp} value={phone} onChange={e => setPhone(e.target.value)} /></label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input className="size-4 shrink-0 accent-[#061625]" type="checkbox" checked={whatsapp} onChange={e => setWhatsapp(e.target.checked)} />
              Send options via WhatsApp for faster replies
            </label>
          </fieldset>
          <p className="text-xs leading-relaxed text-[#061625]/80">By sending this enquiry, you agree that My Caribbean Charters may use your contact details to respond to your request.</p>
          {status === "email-pending" && <p role="alert" className="text-sm">Your enquiry was saved. An email notification is pending. You can retry below.</p>}
          {status === "error" && <p role="alert" className="text-sm">We couldn’t confirm receipt. Please retry or <a className="underline" href="https://wa.me/17865201558">contact MCC on WhatsApp</a>.</p>}
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="min-h-11 rounded-full" disabled={locked} onClick={() => goTo(1)}><ArrowLeft aria-hidden="true" /> Back</Button>
            <Button type="submit" className={action} disabled={status === "sending"}>{status === "sending" ? "Sending…" : status === "email-pending" ? "Retry notification" : "Send my enquiry"} <ArrowRight aria-hidden="true" /></Button>
          </div>
        </div>
      )}
    </form>
  );
}
