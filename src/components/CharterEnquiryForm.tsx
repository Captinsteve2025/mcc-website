"use client";

import { displayDates, type Trip } from "@/lib/concierge/trip";
import { trackMetaLead } from "@/lib/meta-browser";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { charterAttribution, charterSubmissionContext } from "@/lib/charter-attribution";
import { useFormAnalytics } from "@/lib/form-analytics";
import { pushMccEvent, type TrackingFields } from "@/lib/mcc-tracking";
import { charterTypes, cruisingAreas, isCruisingArea, validGuestBreakdown, type CruisingArea } from "@/lib/charter-enquiry-fields";

const field = "grid min-w-0 gap-1.5 text-sm font-medium text-[#061625]";
const control = "min-h-11 w-full min-w-0 border-[#061625]/30 bg-white text-base focus-visible:ring-[#D85F2D]";
const select = `${control} rounded-md border px-3`;
const noReceipt = "We couldn’t confirm receipt. Your details are still here. Please retry this enquiry.";

type YachtPreference = { id: string; name: string };

type AdvisorContext = {
  trip: Trip;
  email?: string;
  favourites?: { token: string; names: string[] };
};

export function CharterEnquiryForm({ initialArea, initialYacht, advisor }: {
  initialArea?: CruisingArea; initialYacht?: YachtPreference; advisor?: AdvisorContext;
}) {
  const trip = advisor?.trip;
  const dates = trip?.start && trip.end ? displayDates(trip.start, trip.end) : trip?.start ?? trip?.timing;
  const preferences = trip ? [
    trip.cabins && "Minimum guest cabins: " + trip.cabins,
    trip.nights && "Preferred nights: " + trip.nights,
    trip.youngest !== undefined && "Youngest child: " + trip.youngest,
    trip.preferences.length && "Preferences: " + trip.preferences.join(", "),
    trip.requirements.length && "Requirements: " + trip.requirements.join(", "),
  ].filter(Boolean).join("\n") : "";
  const selection = advisor?.favourites;
  const privacyId = useId();
  const analytics = useFormAnalytics("charter_enquiry");
  const [area, setArea] = useState<string>(initialArea ?? (trip?.destination === "any" ? "undecided" : trip?.destination) ?? "");
  const [prefillYacht, setPrefillYacht] = useState(initialYacht);
  const [yacht, setYacht] = useState(initialYacht?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<{ reference: string; emailPending: boolean }>();
  const attempt = useRef<{ body: string; reference: string; tracking: TrackingFields }>();
  const inFlight = useRef(false);
  const confirmed = useRef<HTMLHeadingElement>(null);
  const message = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const context = charterAttribution();
    if (isCruisingArea(context.cruising_area)) setArea(value => value || context.cruising_area || "");
    if (!advisor && !initialYacht && context.preferredYacht) {
      setPrefillYacht(context.preferredYacht);
      setYacht(value => value || context.preferredYacht?.name || "");
    }
  }, [initialYacht, advisor]);

  useEffect(() => {
    if (receipt) confirmed.current?.focus();
    if (error) message.current?.focus();
  }, [receipt, error]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || receipt) return;
    if (!attempt.current) {
      const fields = new FormData(event.currentTarget);
      const text = (key: string) => String(fields.get(key) ?? "").trim();
      const dates = text("dates");
      const context = charterSubmissionContext();
      const budget = text("budget");
      const guests = Number(text("guests"));
      const adults = text("adults") ? Number(text("adults")) : null;
      const children = text("children") ? Number(text("children")) : null;
      if (!validGuestBreakdown(guests, adults, children)) {
        setError("Check the guest numbers. When both are entered, adults and children must add up to the total.");
        return;
      }
      if (!text("name") || text("website")) {
        setError("Please check your details and try again.");
        return;
      }
      const reference = crypto.randomUUID();
      const yachtId = yacht === prefillYacht?.name ? prefillYacht.id : null;
      const destination = text("area");
      const charterType = text("charter");
      const budgetUsd = budget ? Number(budget) : null;
      const body = JSON.stringify({
        ...context,
        client_request_id: reference,
        enquiry_kind: "general",
        full_name: text("name"),
        email: text("email"),
        phone: text("phone") || null,
        preferred_dates: dates || "Flexible dates",
        flexible_dates: !dates || fields.get("flexible") === "on",
        guest_count: guests,
        adult_count: adults,
        child_count: children,
        favourites: selection?.token,
        preferred_yacht: yacht.trim() || null,
        preferred_yacht_id: yachtId,
        special_occasion: text("occasion") || null,
        additional_requests: text("preferences") || null,
        privacy_consent: fields.get("privacy") === "on",
        cruising_area: destination,
        charter_type: charterType,
        budget_usd: budgetUsd,
      });
      attempt.current = {
        body,
        reference,
        tracking: {
          entryPoint: advisor ? "advisor" : window.location.pathname === "/" ? "homepage" : "proposal",
          destination, guests, yachtId, charterType, budget: budgetUsd,
          groupType: children === null ? undefined : children > 0 ? "family" : "adults_only",
        },
      };
    }

    inFlight.current = true;
    setBusy(true);
    setError("");
    analytics.record("submitted");
    try {
      const submission = attempt.current;
      const response = await fetch("/api/yacht-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: submission.body,
      });
      const result = await response.json();
      if (response.ok && result.saved === true && typeof result.reference === "string") {
        analytics.record("accepted");
        if (result.reference === submission.reference) {
          trackMetaLead(result.metaEventId);
          pushMccEvent("mcc_enquiry_submitted", submission.tracking, submission.reference);
        }
        setReceipt({ reference: result.reference, emailPending: result.emailPending === true });
        attempt.current = undefined;
      } else if ([400, 403, 409, 413, 415, 429].includes(response.status)) {
        analytics.record("failed");
        setLocked(false);
        attempt.current = undefined;
        setError(response.status === 429 ? "Too many requests. Please try again later." : "Please check your details and try again. If you already received a reference, keep it for follow-up.");
      } else {
        analytics.record("failed");
        setLocked(true);
        setError(noReceipt);
      }
    } catch {
      analytics.record("failed");
      setLocked(true);
      setError(noReceipt);
    } finally {
      setBusy(false);
      inFlight.current = false;
    }
  }

  if (receipt) return (
    <div aria-label="Charter enquiry confirmation" className="rounded-2xl bg-white p-6 text-[#061625] shadow-xl sm:p-10" role="status">
      <CheckCircle2 className="size-10 text-[#1F7A5A]" aria-hidden="true" />
      <h2 ref={confirmed} tabIndex={-1} className="mt-4 font-display text-3xl italic">Your enquiry is in</h2>
      <p className="mt-3">Our charter team will review your preferences and get in touch about your proposal.</p>
      {receipt.emailPending && <p className="mt-2">Your enquiry is saved. An email notification is still pending.</p>}
      <p className="mt-5 break-words rounded-lg bg-[#F8F7F4] px-4 py-3 text-sm"><strong>Reference</strong> {receipt.reference}</p>
    </div>
  );

  return (
    <form ref={analytics.formRef} onFocus={analytics.onFocus} aria-label="Charter enquiry" aria-busy={busy} method="post" action="/api/yacht-enquiries" onSubmit={submit}
      className="min-w-0 rounded-2xl bg-white p-5 text-[#061625] shadow-xl sm:p-8 lg:p-10">
      <fieldset disabled={busy || locked} className="min-w-0">
        <legend className="mb-4 font-display text-2xl italic">Your charter plans</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {selection && <div className="rounded-lg bg-[#F8F7F4] p-3 text-sm sm:col-span-2">
            <strong>Check availability for</strong> {selection.names.join(", ")}
          </div>}
          <label className={field}>Cruising area
            <select className={select} name="area" value={area} onChange={event => setArea(event.target.value)} required>
              <option value="">Select a cruising area</option>
              {Object.entries(cruisingAreas).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className={field}>Charter type
            <select className={select} name="charter" defaultValue={trip?.style ?? (advisor ? "crewed" : "")} required>
              <option value="">Select a charter type</option>
              {Object.entries(charterTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className={field}>Preferred dates (optional)
            <Input className={control} name="dates" defaultValue={dates} placeholder="e.g. February or March" maxLength={200} />
          </label>
          <label className={field}>Number of guests
            <Input className={control} name="guests" defaultValue={trip?.guests} type="number" inputMode="numeric" min={1} max={100} required />
          </label>
          <label className="flex items-center gap-2 text-sm text-[#061625] sm:col-span-2">
            <input className="size-4 accent-[#061625]" name="flexible" defaultChecked={trip?.flexible} type="checkbox" />
            My dates are flexible
          </label>
          {!selection && <label className={field}>Preferred yacht (optional)
            <Input className={control} name="yacht" value={yacht} onChange={event => setYacht(event.target.value)} maxLength={100} />
          </label>}
          <label className={field}>Total charter budget in USD (optional)
            <Input className={control} name="budget" defaultValue={trip?.budget} type="number" inputMode="numeric" min={1} max={100000000} />
          </label>
          <label className={`${field} sm:col-span-2`}>Trip preferences (optional)
            <Textarea className={control} name="preferences" defaultValue={preferences} rows={3} maxLength={selection ? 1100 : 2000} placeholder="Tell us about your group and what you’d like to do." />
          </label>
        </div>
        <details className="mt-4">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium underline underline-offset-4">Add guest breakdown or a special occasion (optional)</summary>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={field}>Number of adults
              <Input className={control} name="adults" type="number" inputMode="numeric" min={0} max={100} />
            </label>
            <label className={field}>Number of children
              <Input className={control} name="children" defaultValue={trip?.children} type="number" inputMode="numeric" min={0} max={100} />
            </label>
            <label className={`${field} sm:col-span-2`}>Special occasion
              <Input className={control} name="occasion" maxLength={200} />
            </label>
          </div>
        </details>
      </fieldset>
      <fieldset disabled={busy || locked} className="mt-6 min-w-0 border-t border-[#061625]/15 pt-5">
        <legend className="float-left mb-4 w-full font-display text-2xl italic">Your contact details</legend>
        <div className="clear-both grid gap-4 sm:grid-cols-2">
          <label className={field}>Full name
            <Input className={control} name="name" autoComplete="name" maxLength={120} required />
          </label>
          <label className={field}>Email address
            <Input className={control} name="email" defaultValue={advisor?.email} type="email" autoComplete="email" maxLength={254} required />
          </label>
          <label className={`${field} sm:col-span-2`}>Phone or WhatsApp (optional)
            <Input className={control} name="phone" type="tel" autoComplete="tel" minLength={5} maxLength={40} />
          </label>
        </div>
        <div className="mt-5 flex min-h-11 items-start gap-3 text-sm leading-relaxed">
          <input id={privacyId} className="mt-1 size-4 shrink-0 accent-[#061625]" name="privacy" type="checkbox" required />
          <div>
            <label htmlFor={privacyId}>I agree that My Caribbean Charters may use my details to respond to this enquiry.</label>{" "}
            <Link href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-2">
              Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
            </Link>
          </div>
        </div>
        <div className="hidden" aria-hidden="true">
          <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
      </fieldset>
      {error && <p ref={message} tabIndex={-1} role="alert" className="mt-4 text-sm text-[#B42318]">{error}</p>}
      <Button type="submit" disabled={busy} className="mt-5 min-h-11 w-full whitespace-normal rounded-full text-[#061625] sm:w-auto">
        {busy ? "Sending…" : locked ? "Retry enquiry" : "Send enquiry"}
        <ArrowRight aria-hidden="true" />
      </Button>
    </form>
  );
}
