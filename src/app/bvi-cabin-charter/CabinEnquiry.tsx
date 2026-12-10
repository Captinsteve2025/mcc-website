"use client";

import { trackMetaLead } from "@/lib/meta-browser";

import { useRef, useState, type FormEvent } from "react";
import { charterSubmissionContext } from "@/lib/charter-attribution";
import { useFormAnalytics } from "@/lib/form-analytics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cabinBookingEmail } from "./calendar";
import { cabinYachts } from "./yachts";

type Mode = "enquiry" | "hold" | "callback";

export function CabinEnquiry({ mode, dates, departureId, cabin, nights, yachtId, onYachtChange }: {
  mode: Mode;
  dates: string;
  departureId?: string;
  cabin: string;
  nights: string;
  yachtId: string;
  onYachtChange: (yachtId: string) => void;
}) {
  const analytics = useFormAnalytics("cabin_charter");
  const [status, setStatus] = useState<"idle" | "sending" | "saved" | "email-pending" | "error">("idle");
  const [brokerPending, setBrokerPending] = useState(false);
  const attempt = useRef<{ data: string; id: string }>();
  const sending = useRef(false);
  const callback = mode === "callback";
  const action = callback ? "Request a callback" : mode === "hold" ? "Send hold request" : "Send cabin enquiry";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || status === "saved") return;
    const retrying = status === "email-pending";
    const fields = new FormData(event.currentTarget);
    const value = (key: string) => String(fields.get(key) ?? "").trim();
    const yacht = cabinYachts.find(item => item.id === value("yacht"))?.name;
    if (!yacht && status !== "email-pending") return;
    const details = [
      "Request: " + (callback ? "Callback" : mode === "hold" ? "Broker-reviewed cabin hold" : "Cabin availability"),
      departureId && "Departure: " + departureId,
      value("cabin") && "Cabin: " + value("cabin"),
      nights && "Trip length: " + nights + " nights",
      value("notes") && "Notes: " + value("notes"),
    ].filter(Boolean).join("\n");
    const data = JSON.stringify({
      ...charterSubmissionContext(),
      cruising_area: "british-virgin-islands",
      yacht_slug: "bvi-cabin-charter",
      cabin_request: mode,
      yacht_name: yacht,
      full_name: value("name"),
      email: value("email"),
      phone: value("phone") || null,
      preferred_dates: value("dates") || "Flexible dates",
      flexible_dates: !value("dates"),
      guest_count: Number(value("guests")),
      additional_requests: details,
      privacy_consent: fields.get("consent") === "on",
    });
    if (status !== "email-pending" && attempt.current?.data !== data) attempt.current = { data, id: crypto.randomUUID() };
    const submission = attempt.current;
    if (!submission) return;
    sending.current = true;
    setStatus("sending");
    if (!retrying) analytics.record("submitted");
    try {
      const response = await fetch("/api/yacht-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...JSON.parse(submission.data), client_request_id: submission.id }),
      });
      const result = await response.json();
      if (response.ok && result.saved === true) {
        trackMetaLead(result.metaEventId);
        if (!retrying) analytics.record("accepted");
        setBrokerPending(result.brokerEmailPending === true);
        setStatus(result.emailPending === true || result.brokerEmailPending === true ? "email-pending" : "saved");
      } else {
        if (!retrying) analytics.record("failed");
        setStatus(retrying ? "email-pending" : "error");
      }
    } catch {
      if (!retrying) analytics.record("failed");
      setStatus(retrying ? "email-pending" : "error");
    } finally {
      sending.current = false;
    }
  }

  if (status === "saved") {
    return (
      <div role="status" className="rounded-xl bg-white p-6 text-[#061625] sm:p-8">
        <h3 className="font-display text-2xl font-normal italic">Your request is in</h3>
        <p className="mt-2">Our charter team will follow up. Your cabin and any hold are subject to confirmation.</p>
        <p className="mt-3 break-words text-sm">Reference {attempt.current?.id}</p>
        <Button type="button" variant="outline" className="mt-4" onClick={() => { attempt.current = undefined; setStatus("idle"); }}>Send another request</Button>
      </div>
    );
  }

  return (
    <form ref={analytics.formRef} onFocus={analytics.onFocus} method="post" action="/api/yacht-enquiries" aria-label="Cabin charter enquiry" aria-busy={status === "sending"} onSubmit={submit} className="space-y-4 rounded-xl bg-white p-5 text-[#061625] shadow-sm sm:p-8">
      <h3 className="font-display text-2xl font-normal italic">{callback ? "Request a callback" : mode === "hold" ? "Request a cabin hold" : "Quick enquiry"}</h3>
      {nights && <p className="rounded-md bg-[#F8F7F4] px-3 py-2 text-sm font-medium">{nights} nights</p>}
      {mode === "hold" && <p className="text-sm">Our team will confirm whether a hold is available and when it expires.</p>}
      <fieldset disabled={status === "sending"} className="space-y-4">
        <fieldset disabled={status === "email-pending"} className="space-y-4">
          <label className="grid gap-1 text-sm font-medium">
            Yacht
            <select name="yacht" value={yachtId} onChange={event => onYachtChange(event.target.value)} required
              className="h-11 rounded-md border border-[#061625]/25 bg-white px-3 text-base">
              {cabinYachts.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-medium">Name<Input name="name" autoComplete="name" maxLength={120} required /></label>
            <label className="grid gap-1 text-sm font-medium">Email<Input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
            <label className="grid gap-1 text-sm font-medium">
              Phone or WhatsApp
              <Input name="phone" type="tel" autoComplete="tel" minLength={5} maxLength={40} required />
            </label>
            <label className="grid gap-1 text-sm font-medium">Guests<Input name="guests" type="number" min={1} max={100} defaultValue={2} required /></label>
            {departureId || (mode === "hold" && dates) ? (
              <p className="text-sm"><strong>{departureId ? "Selected sailing" : "Preferred departure date"}</strong><br />{dates}<input type="hidden" name="dates" value={dates} /></p>
            ) : (
              <label className="grid gap-1 text-sm font-medium">Preferred dates (optional)<Input key={dates} name="dates" defaultValue={dates} placeholder="Flexible dates" maxLength={200} /></label>
            )}
            {departureId && cabin ? (
              <p className="text-sm"><strong>Selected cabin</strong><br />{cabin}<input type="hidden" name="cabin" value={cabin} /></p>
            ) : (
              <label className="grid gap-1 text-sm font-medium">Cabin preference (optional)<Input key={cabin} name="cabin" defaultValue={cabin} maxLength={80} /></label>
            )}
          </div>
          <label className="grid gap-1 text-sm font-medium">
            {callback ? "Best time to call or other notes (optional)" : "Notes, such as dietary needs (optional)"}
            <Textarea name="notes" rows={2} maxLength={1500} />
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input className="mt-1 h-4 w-4 shrink-0 accent-[#061625]" name="consent" type="checkbox" required />
            <span>I agree that My Caribbean Charters may use my details to respond to this request.</span>
          </label>
        </fieldset>
        {status === "email-pending" && <p role="alert" className="font-medium">
          We saved your request. {brokerPending ? "The notification to our team is pending." : "Your email acknowledgement is pending."} Retry here or <a className="underline" href={"mailto:" + cabinBookingEmail}>email MCC</a>. <span className="block break-words">Reference {attempt.current?.id}</span>
        </p>}
        {status === "error" && <p role="alert" className="font-medium">We couldn’t confirm receipt. Please try again or contact MCC directly.</p>}
        <Button type="submit" className="text-[#061625]">{status === "sending" ? "Sending…" : status === "email-pending" ? "Retry email" : action}</Button>
      </fieldset>
    </form>
  );
}
