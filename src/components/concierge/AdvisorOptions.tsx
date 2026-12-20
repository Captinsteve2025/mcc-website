"use client";

import { useState, type FormEvent } from "react";
import { charterTypes } from "@/lib/charter-enquiry-fields";
import { readTrip, styles, type Trip } from "@/lib/concierge/trip";
import { holdRequestToday } from "@/lib/hold-request";
import { action, control } from "./Panel";

export function AdvisorOptions({ trip, onTrip }: { trip: Trip; onTrip: (value: Trip) => void }) {
  const [error, setError] = useState("");
  const field = "grid min-w-0 gap-1.5 text-sm";
  const input = control + " min-w-0 w-full max-w-full";
  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const count = (field: string) => fields.get(field) ? Number(fields.get(field)) : undefined;
    const start = fields.get("start");
    const end = fields.get("end");
    if ((end && !start) || (start && end && end <= start)) {
      setError("Choose a return date after your start date.");
      return;
    }
    const children = count("children");
    if (count("youngest") !== undefined && !children) {
      setError("Include the number of children travelling.");
      return;
    }
    onTrip(readTrip({
      ...trip, start, end, flexible: fields.has("flexible"), timing: start ? undefined : trip.timing,
      nights: start && end ? undefined : trip.nights,
      children, youngest: count("youngest"), budget: count("budget"), cabins: count("cabins"), style: fields.get("style"),
    }));
    const details = event.currentTarget.closest("details");
    details?.removeAttribute("open");
    details?.querySelector("summary")?.focus();
    setError("");
  }
  return <details className="rounded-xl border border-[#061625]/15 bg-white">
    <summary className="min-h-11 cursor-pointer px-4 py-3 text-sm font-medium">Dates, budget &amp; trip details</summary>
    <form key={JSON.stringify(trip)} className="grid min-w-0 gap-3 p-4 pt-1 sm:grid-cols-2" onSubmit={apply}>
      <label className={field}>Charter style
        <select name="style" className={input} defaultValue={trip.style}>
          <option value="">Any charter style</option>
          {styles.map(style => <option key={style} value={style}>{charterTypes[style]}</option>)}
        </select>
      </label>
      <label className={field}>Total budget (USD)
        <input className={input} type="number" inputMode="numeric" name="budget" defaultValue={trip.budget} min={1} max={100000000} />
      </label>
      <label className={field}>Preferred start
        <input className={input} type="date" name="start" min={holdRequestToday()} defaultValue={trip.start} />
      </label>
      <label className={field}>Preferred return
        <input className={input} type="date" name="end" min={holdRequestToday()} defaultValue={trip.end} />
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" name="flexible" defaultChecked={trip.flexible} /> My dates are flexible</label>
      <label className={field}>Minimum guest cabins
        <input className={input} type="number" name="cabins" inputMode="numeric" min={1} max={100} defaultValue={trip.cabins} />
      </label>
      <label className={field}>Children in your group
        <input className={input} type="number" name="children" inputMode="numeric" min={0} max={trip.guests ?? 100} defaultValue={trip.children} />
      </label>
      <label className={field}>Youngest child’s age
        <input className={input} type="number" name="youngest" inputMode="numeric" min={0} max={17} defaultValue={trip.youngest} />
      </label>
      {error && <p role="alert" className="text-sm sm:col-span-2">{error}</p>}
      <button type="submit" className={action}>Apply preferences</button>
    </form>
  </details>;
}
