"use client";

import { useState } from "react";
import { Plane, Ship } from "lucide-react";
import { pillClass } from "./CharterMedia";

const resortFerry = "https://www.scrubisland.com/location/";
const bviFerries = "https://www.bvitourism.com/ferry-schedules";
const ferryLink = "font-semibold underline decoration-[#D85F2D] underline-offset-4 hover:decoration-2";

export function ArrivalRoutes() {
  const [route, setRoute] = useState<"air" | "ferry">("air");

  return (
    <section id="getting-here" aria-labelledby="getting-here-heading" className="scroll-mt-24 rounded-3xl border border-[#061625]/10 bg-white p-6 sm:p-10">
      <h2 id="getting-here-heading" className="font-display text-3xl font-normal italic md:text-4xl">Getting to Scrub Island</h2>
      <p className="mt-3 max-w-3xl leading-relaxed text-[#061625]/80">
        Use this guide for departures that board at Scrub Island. Some Ipanema sailings board at Soper’s Hole Marina, so check your departure before planning transfers.
      </p>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Arrival options">
        <button type="button" className={pillClass + " inline-flex items-center gap-2"} aria-pressed={route === "air"} aria-controls="arrival-route" onClick={() => setRoute("air")}><Plane size={17} aria-hidden="true" /> Fly to Beef Island</button>
        <button type="button" className={pillClass + " inline-flex items-center gap-2"} aria-pressed={route === "ferry"} aria-controls="arrival-route" onClick={() => setRoute("ferry")}><Ship size={17} aria-hidden="true" /> Ferry from St. Thomas</button>
      </div>
      <div id="arrival-route" aria-live="polite" className="mt-5 rounded-2xl bg-[#F8F7F4] p-5 sm:p-6">
        {route === "air" ? (
          <>
            <h3 className="font-display text-2xl italic">Terrance B. Lettsome International Airport (EIS)</h3>
            <p className="mt-2 max-w-3xl leading-relaxed">From the airport, take a short walk or a two-minute taxi ride to the Trellis Bay ferry dock, then board the complimentary Scrub Island ferry to the charter base.</p>
            <p className="mt-3 max-w-3xl leading-relaxed">The BVI Tourist Board lists Trellis Bay departures hourly from 5:45 am to 10:45 pm, and Scrub Island departures hourly from 6:30 am to 10:30 pm. Check the resort’s timetable before you travel.</p>
            <p className="mt-4"><a href={resortFerry} className={ferryLink}>Scrub Island ferry schedule</a></p>
          </>
        ) : (
          <>
            <h3 className="font-display text-2xl italic">Charlotte Amalie to Road Town</h3>
            <p className="mt-2 max-w-3xl leading-relaxed">Take the ferry from Charlotte Amalie, St. Thomas, to Road Town, Tortola. Allow about 45 minutes by taxi from the Road Town Ferry Dock to Trellis Bay, then catch the complimentary ferry to Scrub Island.</p>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              <li><a href={bviFerries} className={ferryLink}>St. Thomas–Tortola ferry schedules</a></li>
              <li><a href={resortFerry} className={ferryLink}>Scrub Island ferry schedule</a></li>
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
