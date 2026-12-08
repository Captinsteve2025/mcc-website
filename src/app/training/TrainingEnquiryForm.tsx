"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MCC_BOOKINGS_EMAIL } from "@/lib/bookings-contact";
import { useFormAnalytics } from "@/lib/form-analytics";
import { trainingDetails, trainingProgrammes, type TrainingProgramme, type TrainingSelection } from "./enquiry-options";

type ExtraField = {
  name: keyof typeof trainingDetails;
  label: string;
  options?: string[];
  placeholder?: string;
};

type Props = {
  programme?: TrainingProgramme;
  selection?: TrainingSelection;
  fields?: ExtraField[];
  submitLabel?: string;
};

const labelClass = "block space-y-2 text-sm font-medium text-[#061625]";
const selectClass = "h-11 w-full rounded-lg border border-input bg-background px-3 text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9739]";

export function TrainingEnquiryForm({ programme, selection, fields = [], submitLabel = "Submit Enquiry" }: Props) {
  const analytics = useFormAnalytics("training");
  const retry = useRef<{ draft: string; reference: string } | null>(null);
  const inFlight = useRef(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const [reference, setReference] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;

    const data = new FormData(event.currentTarget);
    const name = [data.get("firstName"), data.get("lastName")].map((value) => String(value ?? "").trim()).join(" ").trim();
    data.delete("firstName");
    data.delete("lastName");
    const payload = {
      ...Object.fromEntries(data),
      name,
      programme: programme ?? data.get("programme"),
      source: programme ? trainingProgrammes[programme].path : trainingProgrammes.general.path,
      consent: data.get("consent") === "on",
      ...selection,
    };
    const draft = JSON.stringify(payload);
    const request = retry.current?.draft === draft
      ? retry.current
      : { draft, reference: crypto.randomUUID() };
    retry.current = request;

    inFlight.current = true;
    setSending(true);
    setError(false);
    analytics.record("submitted");
    try {
      const response = await fetch("/api/training-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, reference: request.reference }),
      });
      const result = await response.json();
      if (!response.ok || result.reference !== request.reference) throw new Error("Training enquiry was not accepted");
      analytics.record("accepted");
      setReference(result.reference);
    } catch {
      analytics.record("failed");
      setError(true);
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }

  if (reference) {
    return (
      <div role="status" className="rounded-lg bg-[#F8F7F4] p-4 text-sm text-[#061625]">
        <p className="font-semibold">Thank you. Your training enquiry has been sent.</p>
        <p className="mt-1">Our team will contact you using the email address you provided.</p>
        <p className="mt-2 break-all">Reference {reference}</p>
      </div>
    );
  }

  return (
    <form ref={analytics.formRef} onFocus={analytics.onFocus} aria-label="Training enquiry" aria-busy={sending} method="post" action="/api/training-enquiries" onSubmit={submit}>
      <fieldset disabled={sending} className="min-w-0 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            <span>First Name</span>
            <Input name="firstName" className="h-11" autoComplete="given-name" maxLength={75} required />
          </label>
          <label className={labelClass}>
            <span>Last Name</span>
            <Input name="lastName" className="h-11" autoComplete="family-name" maxLength={75} required />
          </label>
          <label className={labelClass}>
            <span>Email</span>
            <Input type="email" name="email" className="h-11" autoComplete="email" maxLength={254} required />
          </label>
          <label className={labelClass}>
            <span>Phone (optional)</span>
            <Input type="tel" name="phone" className="h-11" autoComplete="tel" maxLength={50} />
          </label>
        </div>
        {!programme && (
          <label className={labelClass}>
            <span>Programme Interest</span>
            <select name="programme" className={selectClass} defaultValue="" required>
              <option value="" disabled>Select a programme</option>
              {Object.entries(trainingProgrammes).map(([key, option]) => (
                <option key={key} value={key}>{option.label}</option>
              ))}
            </select>
          </label>
        )}
        {fields.map(({ name, label, options, placeholder }) => (
          <label key={name} className={labelClass}>
            <span>{label} (optional)</span>
            {options ? (
              <select name={name} className={selectClass} defaultValue="">
                <option value="">Select an option</option>
                {options.map((option) => <option key={option}>{option}</option>)}
              </select>
            ) : (
              <Input name={name} className="h-11" maxLength={240} placeholder={placeholder} />
            )}
          </label>
        ))}
        <label className={labelClass}>
          <span>Message (optional)</span>
          <Textarea name="message" rows={4} maxLength={2000} placeholder="Tell us about your training goals or questions" />
        </label>
        <label className="flex items-start gap-3 text-sm text-[#061625]">
          <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#061625]" />
          <span>I agree that My Caribbean Charters may contact me about this training enquiry.</span>
        </label>
        <div hidden>
          <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
        <Button type="submit" variant="gold" size="lg" className="h-auto min-h-11 w-full whitespace-normal py-2 text-[#061625]">
          {sending ? "Sending…" : submitLabel}
          <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4 shrink-0" />
        </Button>
      </fieldset>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          We couldn’t send your training enquiry. Please try again or email{" "}
          <a className="break-all underline" href={`mailto:${MCC_BOOKINGS_EMAIL}`}>{MCC_BOOKINGS_EMAIL}</a>.
        </p>
      )}
    </form>
  );
}
