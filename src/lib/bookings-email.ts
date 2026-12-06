import "server-only";

import { MCC_BOOKINGS_EMAIL } from "./bookings-contact";
import type { Email } from "./resend-email";

export const MCC_BOOKINGS_ENVELOPE = {
  from: `My Caribbean Charters <${MCC_BOOKINGS_EMAIL}>`,
  reply_to: MCC_BOOKINGS_EMAIL,
};

export function isRetiredBookingsAddress(value: string): boolean {
  // Historical address is for comparison only. It is never used as a recipient.
  return value.trim().toLowerCase() === MCC_BOOKINGS_EMAIL.replace(/^bookings@/, "booking@");
}

export function approvedBookingsEnvelope(message: Email, audience?: "broker" | "guest"): boolean {
  return message?.from === MCC_BOOKINGS_ENVELOPE.from && message?.reply_to === MCC_BOOKINGS_ENVELOPE.reply_to
    && Array.isArray(message.to) && message.to.length === 1 && typeof message.to[0] === "string"
    && !isRetiredBookingsAddress(message.to[0])
    && (audience !== "broker" || message.to[0] === MCC_BOOKINGS_EMAIL);
}
