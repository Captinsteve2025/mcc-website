"use client";

import { track } from "@vercel/analytics";
import { useEffect, useRef, type FocusEvent } from "react";

type FormType = "charter_enquiry" | "yacht_proposal" | "yacht_hold" | "cabin_charter" |
  "sail_and_stay" | "training" | "concierge_shortlist" | "concierge_availability" | "concierge_hold";
type SubmissionEvent = "contact_step" | "submitted" | "accepted" | "failed";

export function useFormAnalytics(formType: FormType) {
  const formRef = useRef<HTMLFormElement>(null);
  const viewed = useRef(false);
  const started = useRef(false);

  useEffect(() => {
    const form = formRef.current;
    if (!form || viewed.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (viewed.current || !entries.some(entry => entry.isIntersecting)) return;
      viewed.current = true;
      track("web_form_viewed", { form_type: formType });
      observer.disconnect();
    });
    observer.observe(form);
    return () => observer.disconnect();
  }, [formType]);

  function record(event: SubmissionEvent) {
    if (event === "submitted" || event === "contact_step") start();
    track(`web_form_${event}`, { form_type: formType });
  }

  function start() {
    if (started.current) return;
    started.current = true;
    if (!viewed.current) {
      viewed.current = true;
      track("web_form_viewed", { form_type: formType });
    }
    track("web_form_started", { form_type: formType });
  }

  function onFocus({ target }: FocusEvent<HTMLFormElement>) {
    if (target.matches("input, select, textarea, button")) start();
  }

  return { formRef, onFocus, record };
}
