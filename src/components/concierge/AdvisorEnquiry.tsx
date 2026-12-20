"use client";

import { CharterEnquiryForm } from "@/components/CharterEnquiryForm";
import { MCC_BOOKINGS_EMAIL } from "@/lib/bookings-contact";
import type { Trip } from "@/lib/concierge/trip";
import { readSession } from "./session";
import { textLink } from "./Panel";

export default function AdvisorEnquiry({ trip, favourites }: {
  trip: Trip; favourites?: { token: string; names: string[] };
}) {
  return <div className="space-y-3">
    {!favourites && <p className="text-sm">Live chat is offline. Send your plans to our charter team or call{" "}
      <a className={textLink} href="tel:+17865201558">+1 786 520 1558</a>.</p>}
    <CharterEnquiryForm advisor={{ trip, email: readSession().email, favourites }} />
    <p className="break-words text-center text-sm">You can also email <a className={textLink} href={"mailto:" + MCC_BOOKINGS_EMAIL}>{MCC_BOOKINGS_EMAIL}</a>.</p>
  </div>;
}
