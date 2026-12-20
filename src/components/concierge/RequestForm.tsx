"use client";

import { charterSubmissionContext } from "@/lib/charter-attribution";
import { holdNotice } from "@/lib/concierge/favourites";
import { trackMetaLead } from "@/lib/meta-browser";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";
import { useFormAnalytics } from "@/lib/form-analytics";
import { pushMccEvent, tripGroupType, type TrackingEntry } from "@/lib/mcc-tracking";
import { holdRequestToday } from "@/lib/hold-request";
import { displayDates, emailPattern, isDate, type Match, type Trip } from "@/lib/concierge/trip";
import { action, chip, control, textLink } from "./Panel";
import { readSession, referenceFor, updateSession } from "./session";

export type RequestTarget =
  | { kind: "shortlist"; token: string; matches: Match[]; favourites?: boolean }
  | { kind: "availability" | "hold"; id: string; name: string; managed?: boolean };

export function RequestForm({ target, initialTrip: trip, entryPoint, onClose, onTrip }: {
  target: RequestTarget;
  initialTrip: Trip;
  entryPoint: TrackingEntry;
  onClose?: () => void;
  onTrip: (trip: Trip) => void;
}) {
  const fieldId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const [email, setEmail] = useState(() => readSession().email ?? "");
  const [editEmail, setEditEmail] = useState(() => !readSession().email);
  const [marketing, setMarketing] = useState(false);
  const [dateValue, setDateValue] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pending, setPending] = useState(false);
  const [retryDelivery, setRetryDelivery] = useState(false);
  const inFlight = useRef(false);
  const requestRef = useRef<{ fingerprint: string; reference: string } | null>(null);
  const { kind } = target;
  const analytics = useFormAnalytics(`concierge_${kind}`);
  const requireStart = kind === "hold" ? !trip.start : kind === "availability" && !trip.start && !trip.timing && !trip.flexible;
  const requireEnd = kind !== "shortlist" && !!trip.start && !trip.end && !trip.flexible;
  const dates = trip.start && trip.end ? displayDates(trip.start, trip.end) : trip.timing ?? (trip.flexible ? "Dates flexible" : "");
  const label = requireStart ? "When would you like to start?" : requireEnd ? "When would you like to return?"
    : editEmail ? "What’s your email address?" : "Review your request";
  const title = kind === "shortlist" ? "Email my shortlist"
    : kind === "hold" ? "Request a courtesy hold" : "Check availability";
  const yacht = target.kind === "shortlist" ? target.matches.map(match => match.name).join(", ") : target.name;

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [label, success]);

  function updateDates(changes: Partial<Trip>) {
    const next = { ...trip, ...changes };
    onTrip(next);
    setDateValue("");
    setError("");
  }

  async function send() {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError("");
    const details = {
      kind, favourites: target.kind === "shortlist" && target.favourites, yachtId: target.kind !== "shortlist" ? target.id : undefined,
      email: email.trim().toLowerCase(), trip, marketing,
    };
    const shortlist = target.kind === "shortlist" ? target.token : undefined;
    const selection = target.kind === "shortlist" ? target.matches.map(({ id, rate, reason }) => [id, rate, reason]) : undefined;
    const fingerprint = JSON.stringify({ ...details, selection });
    if (requestRef.current?.fingerprint !== fingerprint) requestRef.current = { fingerprint, reference: referenceFor(fingerprint) };
    const { reference } = requestRef.current;
    if (!success) analytics.record("submitted");
    try {
      const response = await fetch("/api/charter-concierge/requests", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...charterSubmissionContext(), ...details, shortlist, reference }),
      });
      const body = await response.json();
      if (!response.ok || body.saved !== true || body.reference !== reference) {
        if (!success) analytics.record("failed");
        setError(body.error ?? "We couldn’t confirm receipt. Please try again.");
        return;
      }
      if (body.saved === true && body.reference === reference && (kind !== "shortlist" || body.emailPending === false)) {
        if (kind !== "shortlist") trackMetaLead(body.metaEventId);
        pushMccEvent(`mcc_concierge_${kind}_submitted`, {
          entryPoint, destination: trip.destination, guests: trip.guests, groupType: tripGroupType(trip),
          yachtId: target.kind === "shortlist" ? undefined : target.id,
          managed: target.kind === "shortlist" ? undefined : target.managed,
          charterType: trip.style ?? "crewed", budget: trip.budget,
        }, reference);
      }
      if (!success) {
        trackEvent(`concierge_${kind}_request`);
        analytics.record("accepted");
      }
      if (target.kind === "hold") setSuccess(`Hold requested for ${target.name}, ${dates}. MCC will email you when the hold is confirmed.`);
      if (target.kind === "availability") setSuccess(`Availability request received for ${target.name}. MCC will email you after checking the dates.`);
      if (target.kind === "shortlist") setSuccess(body.emailPending ? "Shortlist request received. Email delivery is pending." : "Your shortlist is on its way.");
      setRetryDelivery(body.emailPending === true);
    } catch {
      if (!success) analytics.record("failed");
      setError("We couldn’t confirm receipt. Your details are still here. Please try again.");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  function advance(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (requireStart || requireEnd) {
      if (!isDate(dateValue) || (requireStart && dateValue < holdRequestToday()) || (requireEnd && dateValue <= trip.start!)) {
        setError(requireEnd ? "Choose an end date after the start date." : "Choose a date today or later.");
        return;
      }
      updateDates(requireStart
        ? { start: dateValue, end: undefined, flexible: false }
        : { end: dateValue, timing: trip.timing, flexible: false });
      return;
    }
    if (editEmail) {
      const value = email.trim().toLowerCase();
      if (!emailPattern.test(value) || value.length > 254) {
        setError("Enter a valid email address.");
        return;
      }
      setEmail(value);
      updateSession({ email: value });
      setEditEmail(false);
      return;
    }
    void send();
  }

  return (
    <section className="rounded-xl border border-[#061625]/15 bg-white p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <h3 className="font-display text-xl italic">{title}</h3>
        {onClose && <button type="button" className={textLink + " text-sm"} onClick={onClose}>Back to yachts</button>}
      </div>
      {kind === "hold" && <p className="mb-3 text-sm">{holdNotice}</p>}
      {success ? (
        <div className="space-y-3">
          <h4 tabIndex={-1} ref={heading} className="text-sm font-medium">{success}</h4>
          {retryDelivery && <button className={chip} type="button" disabled={pending} onClick={() => void send()}>{pending ? "Retrying…" : "Retry email delivery"}</button>}
          {error && <p role="alert" className="text-sm">{error}</p>}
        </div>
      ) : (
        <form ref={analytics.formRef} onFocus={analytics.onFocus} onSubmit={advance} className="space-y-3">
          <p className="text-sm text-[#061625]/75">{yacht}{dates && kind !== "shortlist" ? ` · ${dates}` : ""}</p>
          <h4 ref={heading} tabIndex={-1} className="font-medium">{label}</h4>
          {requireStart || requireEnd ? (
            <>
              <label htmlFor={fieldId} className="sr-only">{requireStart ? "Start date" : "End date"}</label>
              <input id={fieldId} className={control + " block max-w-full"} required type="date" value={dateValue} onChange={event => setDateValue(event.target.value)} />
              {kind === "availability" && <button className={chip} type="button" onClick={() => updateDates({ flexible: true, start: undefined, end: undefined, timing: undefined })}>Dates flexible</button>}
            </>
          ) : editEmail ? (
            <>
              <label htmlFor={fieldId} className="sr-only">Email address</label>
              <input id={fieldId} className={control + " block w-full max-w-sm"} required type="email" autoComplete="email" value={email} maxLength={254} onChange={event => setEmail(event.target.value)} />
            </>
          ) : (
            <>
              <p className="flex flex-wrap items-center gap-3 break-all text-sm"><span>{email}</span><button type="button" className={textLink} onClick={() => setEditEmail(true)}>Edit email</button></p>
              {kind !== "shortlist" && <button type="button" className={textLink + " block text-sm"} onClick={() => updateDates({ start: undefined, end: undefined, timing: undefined, flexible: false })}>Edit dates</button>}
              {kind !== "shortlist" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={marketing} onChange={event => setMarketing(event.target.checked)} /> Email me MCC charter news and offers</label>}
              <p className="text-xs text-[#061625]/80">MCC uses your email to respond to this request. <Link href="/privacy-policy" target="_blank" className={textLink}>Privacy policy</Link></p>
            </>
          )}
          <button type="submit" className={action} disabled={pending}>{pending ? "Sending…" : requireStart || requireEnd || editEmail ? "Continue" : kind === "hold" ? "Request hold" : kind === "shortlist" ? "Send shortlist" : "Send availability request"}</button>
          {error && <p role="alert" className="text-sm">{error}</p>}
        </form>
      )}
    </section>
  );
}
