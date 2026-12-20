import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { NextResponse } from "next/server";
import { campaignAttribution, enquiryPage, isCruisingArea } from "@/lib/charter-enquiry-fields";
import { isNonProductionVercel } from "@/lib/enquiry-environment";
import { prepareMetaLead } from "@/lib/meta-server";
import { MCC_BOOKINGS_EMAIL } from "@/lib/bookings-contact";
import { MCC_BOOKINGS_ENVELOPE, isRetiredBookingsAddress } from "@/lib/bookings-email";
import { deliverCharterNotification, enquiryReferencePattern, enquiryServices } from "@/lib/charter-enquiry";
import { CyaApiError, getYachtDetail } from "@/lib/cya";
import { holdRequestToday } from "@/lib/hold-request";
import { parseAccommodation, str } from "@/lib/yacht-detail";
import { YACHT_SITE_ORIGIN } from "@/lib/yacht-social";
import { readConciergeJson } from "@/lib/concierge/http";
import { managedPriority } from "@/lib/concierge/inventory";
import { readShortlist } from "@/lib/concierge/shortlist";
import { destinations, displayDates, emailPattern, readTrip, yachtHref, yachtIdPattern } from "@/lib/concierge/trip";
import type { Email } from "@/lib/resend-email";

export const maxDuration = 30;
const headers = { "Cache-Control": "no-store" };
const replyError = (error: string, status: number) => NextResponse.json({ error }, { status, headers });

export async function POST(request: Request) {
  if (process.env.CHARTER_ENQUIRY_INTAKE_PAUSED === "true") return replyError("Request intake is temporarily unavailable.", 503);
  const body = await readConciergeJson(request);
  if (!body) return replyError("Please check the request and try again.", 400);
  const { kind, reference, yachtId } = body;
  if (kind === "hold" && isNonProductionVercel()) {
    return replyError("Preview only. Courtesy hold submission is disabled. No request was placed.", 503);
  }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const trip = readTrip(body.trip);
  if ((kind !== "shortlist" && kind !== "availability" && kind !== "hold")
    || typeof reference !== "string" || !enquiryReferencePattern.test(reference)
    || !emailPattern.test(email) || email.length > 254 || isRetiredBookingsAddress(email)
    || !trip.guests || !trip.destination
    || (kind !== "shortlist" && (typeof yachtId !== "string" || !yachtIdPattern.test(yachtId)))) {
    return replyError("Please check your trip details and email address.", 400);
  }
  const shortlist = kind === "shortlist" ? readShortlist(body.shortlist, body.favourites === true) : null;
  if (kind === "shortlist" && !shortlist?.length) return replyError("Please refresh your yacht matches before emailing the shortlist.", 400);
  const exactDates = trip.start && trip.end ? displayDates(trip.start, trip.end) : null;
  if (kind === "hold" && (!exactDates || trip.flexible)) return replyError("Choose the exact start and end dates for the hold.", 400);
  if (kind === "availability" && !exactDates && !trip.flexible && !trip.timing) return replyError("Enter your dates or select Dates flexible.", 400);

  const services = enquiryServices();
  if (!services) return replyError("Request intake is temporarily unavailable. Your details are still here.", 503);

  const source = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const ip = isIP(source) ? source.toLowerCase() : "unknown";
  const marketing = body.marketing === true && kind !== "shortlist";
  const hash = createHash("sha256").update(JSON.stringify({ kind, yachtId, email, trip, shortlist, marketing })).digest("hex");
  let firstSave = false;
  let name: string | null = null;
  let yacht: string | null = null;
  try {
    const { data: previous, error: readError } = await services.db.from("yacht_enquiries")
      .select("yacht_name,proposal_payload_hash").eq("client_request_id", reference).abortSignal(AbortSignal.timeout(5000)).maybeSingle();
    if (readError) throw readError;
    if (previous) {
      if (previous.proposal_payload_hash !== hash) return replyError("This reference belongs to another request.", 409);
      name = previous.yacht_name;
    } else if (kind !== "shortlist") {
      if (trip.start && trip.start < holdRequestToday()) return replyError("Choose a start date today or later.", 400);
      const detail = await getYachtDetail(yachtId as string);
      name = str(detail.yachtName)?.replace(/\s+/g, " ").slice(0, 100) ?? null;
      const max = parseAccommodation(detail).pax;
      if (!name || detail.viewyacht_show === false || !max || max < trip.guests) {
        return replyError("This yacht is no longer listed for your group. Choose another yacht.", 400);
      }
    }
    yacht = kind === "shortlist" ? null : yachtId as string;

    if (!previous) {
      const dates = exactDates ?? (trip.flexible ? "Flexible dates" : trip.timing ?? "Dates to be confirmed");
      const details = [
        `Destination: ${destinations[trip.destination]}`,
        `Guests: ${trip.guests}${trip.children ? ` (including ${trip.children} children)` : ""}`,
        trip.youngest !== undefined && `Youngest child: ${trip.youngest}`,
        trip.cabins && `Minimum cabins: ${trip.cabins}`,
        trip.budget && `Indicative budget: USD ${trip.budget}`,
        trip.style && `Charter style: ${trip.style}`,
        trip.nights && `Preferred nights: ${trip.nights}`,
        trip.timing && exactDates && `Timing note: ${trip.timing}`,
        trip.preferences.length && `Preferences: ${trip.preferences.join(", ")}`,
        trip.requirements.length && `Requirements: ${trip.requirements.join(", ")}`,
      ].filter(Boolean).join("\n");
      const subject = kind === "hold" ? "Priority courtesy hold request" : "Check yacht availability";
      const broker: Email | null = yacht ? {
        ...MCC_BOOKINGS_ENVELOPE,
        to: [MCC_BOOKINGS_EMAIL],
        subject: `MCC | ${subject} | ${name}`,
        text: [
          `Reference: ${reference}`, `Yacht: ${name} (${yacht})`, `Requested dates: ${dates}`,
          `Guest email: ${email}`, details,
          kind === "hold" && `Staff action: ${managedPriority(yacht)
            ? "Review authority and check the dates before placing any hold." : "Contact the operator to check and place any hold."} If an authorised hold is confirmed, send the actual expiry date, time and time zone to the guest.`,
        ].filter(Boolean).join("\n\n"),
      } : null;

      const shortlistText = shortlist?.map(item => [
        item.name + (item.managed ? " · MCC Managed" : ""),
        item.rate + " · Indicative",
        item.reason,
        item.availability,
        new URL(yachtHref(item.id), YACHT_SITE_ORIGIN).href,
      ].join("\n")).join("\n\n");
      const introduction = body.favourites === true
        ? "Your saved MCC yachts · Check dates, cruising area and inclusions with MCC."
        : `Your yacht shortlist for ${destinations[trip.destination]} · ${trip.guests} guests`;
      const guest: Email = {
        ...MCC_BOOKINGS_ENVELOPE, to: [email],
        subject: kind === "shortlist" ? "Your MCC yacht shortlist" : `MCC received your ${kind === "hold" ? "courtesy hold" : "availability"} request`,
        text: kind === "shortlist"
          ? `${introduction}\n\n${shortlistText}\n\nReply if you’d like help planning your charter.\n\nMy Caribbean Charters`
          : `We received your request for ${name}, ${dates}. MCC will email you when ${kind === "hold" ? "the hold is confirmed" : "we have checked availability"}.\n\nReference: ${reference}\n\nMy Caribbean Charters`,
      };
      const { data: saved, error: saveError } = await services.db.rpc("submit_charter_enquiry", {
        p_enquiry: {
          client_request_id: reference,
          enquiry_kind: `concierge-${kind}`,
          yacht_slug: yacht,
          yacht_name: name,
          cya_yacht_id: yacht,
          email,
          preferred_dates: dates,
          flexible_dates: trip.flexible,
          guest_count: trip.guests,
          child_count: trip.children,
          additional_requests: details,
          marketing_opt_in: marketing,
          privacy_consent: true,
          lead_source: "MCC Charter Concierge",
          cruising_area: trip.destination === "any" ? "undecided" : trip.destination,
          utm_params: campaignAttribution(body.utm_params),
          originating_page: enquiryPage(body.originating_page),
          submission_page: enquiryPage(body.submission_page),
          marketing_destination: isCruisingArea(body.marketing_destination) ? body.marketing_destination : null,
          budget_usd: trip.budget,
          charter_type: trip.style,
        },
        p_requester_hash: services.requesterHash(ip),
        p_payload_hash: hash,
        p_broker_message: broker,
        p_guest_message: guest,
      }).abortSignal(AbortSignal.timeout(7000));
      if (saveError) throw saveError;
      if (saved === "rate_limited") return NextResponse.json({ error: "Too many requests. Please try again later." },
        { status: 429, headers: { ...headers, "Retry-After": "3600" } });
      if (saved === "conflict" || saved === "legacy") return replyError("This reference belongs to another request.", 409);
      if (saved !== "saved" && saved !== "replayed") throw new Error("Intake incomplete");
      firstSave = saved === "saved";
    }
  } catch (error) {
    if (error instanceof CyaApiError && error.status === 404) return replyError("This yacht could not be found.", 404);
    return replyError("We couldn’t confirm receipt. Your details are still here. Please try again.", 503);
  }

  const meta = firstSave && kind !== "shortlist" ? prepareMetaLead(request, `concierge-${kind}`, reference) : undefined;
  meta?.schedule();
  const audiences = kind === "shortlist" ? ["guest"] as const : ["broker", "guest"] as const;
  const delivery = await Promise.all(audiences.map(audience => deliverCharterNotification(services, reference, audience)
    .catch(() => "pending")));
  const emailPending = delivery.some(outcome => outcome !== "accepted");
  return NextResponse.json({ saved: true, reference, emailPending, metaEventId: meta?.id }, { status: emailPending ? 202 : 200, headers });
}
