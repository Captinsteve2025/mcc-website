"use client";

import { track } from "@vercel/analytics";
import { useEffect, useRef, type FocusEvent } from "react";

type FormType = "charter_enquiry" | "yacht_proposal" | "yacht_hold" | "cabin_charter" |
  "sail_and_stay" | "training" | "concierge_shortlist" | "concierge_availability" | "concierge_hold";
type SubmissionEvent = "contact_step" | "submitted" | "accepted" | "failed";
type FormEvent = SubmissionEvent | "viewed" | "started";

const pending: { formType: FormType; event: FormEvent }[] = [];
let retry: number | undefined;

function flushFormEvents() {
  if (retry !== undefined) window.clearInterval(retry);
  retry = undefined;
  for (const { formType, event } of pending.splice(0)) {
    if (window.va) track(`web_form_${event}`, { form_type: formType });
  }
}

function trackFormEvent(formType: FormType, event: FormEvent) {
  pending.push({ formType, event });
  if (window.va) {
    flushFormEvents();
    return;
  }
  if (retry !== undefined) return;
  // An above-the-fold form can intersect before the Analytics component sets up its queue.
  const deadline = Date.now() + 5000;
  retry = window.setInterval(() => {
    if (window.va || Date.now() >= deadline) flushFormEvents();
  }, 50);
}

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
      trackFormEvent(formType, "viewed");
      observer.disconnect();
    });
    observer.observe(form);
    return () => observer.disconnect();
  }, [formType]);

  function record(event: SubmissionEvent) {
    if (event === "submitted" || event === "contact_step") start();
    trackFormEvent(formType, event);
  }

  function start() {
    if (started.current) return;
    started.current = true;
    if (!viewed.current) {
      viewed.current = true;
      trackFormEvent(formType, "viewed");
    }
    trackFormEvent(formType, "started");
  }

  function onFocus({ target }: FocusEvent<HTMLFormElement>) {
    if (target.matches("input, select, textarea, button")) start();
  }

  return { formRef, onFocus, record };
}
