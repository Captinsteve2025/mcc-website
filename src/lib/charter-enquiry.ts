import "server-only";

import { createHash, createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { cabinYachts } from "@/app/bvi-cabin-charter/yachts";
import { guestRequestReceipt } from "@/lib/guest-request-email";
import { MCC_BOOKINGS_EMAIL } from "./bookings-contact";
import { MCC_BOOKINGS_ENVELOPE, approvedBookingsEnvelope, isRetiredBookingsAddress } from "./bookings-email";
import { isIsolatedPreviewDatabase, isNonProductionVercel } from "./enquiry-environment";
import { readShortlist } from "./concierge/shortlist";
import { resolveEnquiryYacht } from "./enquiry-yacht";
import { cabinRequestTypes, campaignAttribution, charterTypes, cruisingAreas, enquiryPage, isCabinRequest, isCharterType, isCruisingArea, validGuestBreakdown } from "./charter-enquiry-fields";
import { sendResendEmail, type Email } from "./resend-email";

const emailPattern = /^[^\s@<>;,:]+@[^\s@<>;,:]+\.[^\s@<>;,:]+$/;
export const enquiryReferencePattern = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
const audiences = ["broker", "guest"] as const;
type Audience = typeof audiences[number];
const deliveryColumns = {
  broker: "proposal_broker_email_id",
  guest: "proposal_guest_email_id",
} as const;

export function validateEnquiry(body: Record<string, unknown>) {
  const field = (key: string) => typeof body[key] === "string" ? body[key].trim() : "";
  const id = field("client_request_id").toLowerCase();
  const slug = field("yacht_slug");
  const yacht = field("yacht_name");
  const cyaId = field("cya_yacht_id");
  const general = body.enquiry_kind === "general";
  const kind = general ? "general" : slug === "bvi-cabin-charter" ? "cabin" : slug === "sail-stay-bvi" ? "sail-and-stay" : "yacht";
  const name = field("full_name");
  const email = field("email");
  const dates = field("preferred_dates") || (general ? "Flexible dates" : "");
  const phone = field("phone");
  const occasion = field("special_occasion");
  const selection = body.favourites === undefined ? null : readShortlist(body.favourites, true);
  if (body.favourites !== undefined && (!general || !selection?.length || field("preferred_yacht_id") || field("preferred_yacht"))) return null;
  const notes = [
    selection && "Please check availability for my Favourites:\n" + selection.map(item => "- " + item.name + " (CYA " + item.id + ")").join("\n"),
    field("additional_requests"),
  ].filter(Boolean).join("\n\n");
  const guests = body.guest_count;
  const budget = body.budget_usd ?? null;
  const area = body.cruising_area;
  const marketingArea = body.marketing_destination;
  const adults = body.adult_count ?? null;
  const children = body.child_count ?? null;
  const preferredYacht = field("preferred_yacht");
  const preferredYachtId = field("preferred_yacht_id");
  const cabinRequest = body.cabin_request;
  const charterType = body.charter_type;

  if (
    !enquiryReferencePattern.test(id) || (body.enquiry_kind != null && body.enquiry_kind !== kind) ||
    (general ? Boolean(slug || yacht || cyaId) : !slug || !yacht) || slug.length > 100 || yacht.length > 100 ||
    cyaId.length > 64 || !name || name.length > 120 || email.length > 254 || !emailPattern.test(email) || isRetiredBookingsAddress(email) ||
    !dates || dates.length > 200 || (phone && (phone.length < 5 || phone.length > 40)) ||
    occasion.length > 200 || notes.length > 2000 ||
    typeof guests !== "number" || !Number.isInteger(guests) || guests < 1 || guests > 100 ||
    !validGuestBreakdown(guests, adults, children) || preferredYacht.length > 100 || preferredYachtId.length > 64 ||
    (cabinRequest != null && (kind !== "cabin" || !isCabinRequest(cabinRequest))) ||
    (marketingArea != null && !isCruisingArea(marketingArea)) ||
    (budget !== null && (typeof budget !== "number" || !Number.isInteger(budget) || budget < 1 || budget > 100_000_000)) ||
    (area != null && !isCruisingArea(area)) || (charterType != null && !isCharterType(charterType)) ||
    (general && (!isCruisingArea(area) || !isCharterType(charterType))) ||
    Boolean(field("website")) || body.privacy_consent !== true
  ) return null;

  if (kind === "cabin" && (!phone || !cabinYachts.some(option => option.name === yacht) ||
    (area != null && area !== "british-virgin-islands") || (charterType != null && charterType !== "cabin"))) return null;
  if (kind === "sail-and-stay" && ((area != null && area !== "british-virgin-islands") ||
    (charterType != null && charterType !== "sail-and-stay"))) return null;

  let legacyPage = enquiryPage(body.landing_page_url);
  if (!legacyPage && typeof body.landing_page_url === "string") {
    try {
      legacyPage = enquiryPage(new URL(body.landing_page_url).pathname);
    } catch {
      // The legacy field is optional.
    }
  }
  const submission = enquiryPage(body.submission_page) ?? legacyPage;
  const origin = enquiryPage(body.originating_page) ?? submission;
  const utm = campaignAttribution(body.utm_params);

  return {
    client_request_id: id,
    enquiry_kind: kind,
    yacht_slug: slug || null,
    yacht_name: yacht || null,
    cya_yacht_id: cyaId || null,
    full_name: name,
    email,
    phone: phone || null,
    preferred_dates: dates,
    flexible_dates: body.flexible_dates === true || (general && !field("preferred_dates")),
    guest_count: guests,
    special_occasion: occasion || null,
    additional_requests: notes || null,
    marketing_opt_in: body.marketing_opt_in === true,
    privacy_consent: true,
    lead_source: field("lead_source") === "BVI Sail & Stay" ? "BVI Sail & Stay" : utm.utm_source ?? null,
    utm_params: utm,
    landing_page_url: origin ? new URL(origin, "https://www.mycaribbeancharters.com").href : null,
    originating_page: origin,
    submission_page: submission,
    cruising_area: isCruisingArea(area) ? area : kind === "cabin" || kind === "sail-and-stay" ? "british-virgin-islands" : null,
    charter_type: isCharterType(charterType) ? charterType : kind === "cabin" ? "cabin" : kind === "sail-and-stay" ? "sail-and-stay" : null,
    budget_usd: budget,
    adult_count: adults,
    child_count: children,
    preferred_yacht: preferredYacht || null,
    preferred_yacht_id: preferredYachtId || null,
    marketing_destination: isCruisingArea(marketingArea) ? marketingArea : null,
    cabin_request: kind === "cabin"
      ? isCabinRequest(cabinRequest) ? cabinRequest
        : notes.startsWith("Request: Broker-reviewed cabin hold") ? "hold"
          : notes.startsWith("Request: Callback") ? "callback" : "enquiry"
      : null,
  } as const;
}

type Enquiry = NonNullable<ReturnType<typeof validateEnquiry>>;
function brokerSubject(proposal: Enquiry): string {
  if (proposal.cabin_request) return cabinRequestTypes[proposal.cabin_request];
  if (proposal.enquiry_kind === "sail-and-stay") return "Sail & Stay";
  if (proposal.enquiry_kind === "yacht") return `Yacht Enquiry | ${proposal.yacht_name?.replace(/\s+/g, " ")}`;
  if (proposal.charter_type === "captain-only") return "Captain-Only Charter";
  if (proposal.charter_type === "bareboat") return "Bareboat Charter";
  return "General Charter Enquiry";
}

function proposalEmails(proposal: Enquiry): { broker: Email; guest: Email } {
  const dates = proposal.preferred_dates + (proposal.flexible_dates && proposal.preferred_dates !== "Flexible dates" ? " (flexible)" : "");
  const yachtName = proposal.yacht_name ?? proposal.preferred_yacht ?? undefined;
  return {
    broker: {
      ...MCC_BOOKINGS_ENVELOPE,
      to: [MCC_BOOKINGS_EMAIL],
      subject: `MCC | ${brokerSubject(proposal)}`,
      text: [
        `Reference: ${proposal.client_request_id}`,
        proposal.yacht_name && `Yacht: ${proposal.yacht_name}`,
        proposal.preferred_yacht && `Preferred yacht: ${proposal.preferred_yacht}`,
        `Preferred dates: ${dates}`,
        `Guests: ${proposal.guest_count}`,
        proposal.adult_count != null && `Adults: ${proposal.adult_count}`,
        proposal.child_count != null && `Children: ${proposal.child_count}`,
        proposal.cruising_area && `Cruising area: ${cruisingAreas[proposal.cruising_area]}`,
        proposal.charter_type && `Charter type: ${charterTypes[proposal.charter_type]}`,
        proposal.budget_usd && `Budget (USD): ${proposal.budget_usd}`,
        proposal.originating_page && `Originating page: ${proposal.originating_page}`,
        proposal.submission_page && `Submission page: ${proposal.submission_page}`,
        proposal.marketing_destination && `Marketing destination: ${cruisingAreas[proposal.marketing_destination]}`,
        `Guest: ${proposal.full_name} <${proposal.email}>`,
        proposal.phone && `Telephone or WhatsApp: ${proposal.phone}`,
        proposal.special_occasion && `Special occasion: ${proposal.special_occasion}`,
        proposal.additional_requests && `Additional requests: ${proposal.additional_requests}`,
        proposal.cya_yacht_id && `CYA yacht ID: ${proposal.cya_yacht_id}`,
      ].filter(Boolean).join("\n\n"),
    },
    guest: {
      ...MCC_BOOKINGS_ENVELOPE,
      to: [proposal.email],
      ...guestRequestReceipt({
        kind: proposal.cabin_request === "hold" ? "hold" : "proposal",
        fullName: proposal.full_name,
        yachtName,
        cruisingArea: proposal.cruising_area ? cruisingAreas[proposal.cruising_area] : undefined,
        charterType: proposal.charter_type ? charterTypes[proposal.charter_type] : undefined,
        dates,
        guests: proposal.guest_count,
        reference: proposal.client_request_id,
      }),
    },
  };
}

export function enquiryServices() {
  const preview = isNonProductionVercel();
  const url = preview ? process.env.PREVIEW_ENQUIRY_SUPABASE_URL : process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = preview ? process.env.PREVIEW_ENQUIRY_SUPABASE_SERVICE_ROLE_KEY : process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || (preview && !isIsolatedPreviewDatabase(url))) return null;
  return {
    db: createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } }),
    apiKey: preview ? undefined : process.env.RESEND_API_KEY,
    requesterHash: (ip: string) => createHmac("sha256", key).update(ip).digest("hex"),
  };
}

type Services = NonNullable<ReturnType<typeof enquiryServices>>;
type Delivery = "accepted" | "pending" | "failed" | "needs_review";
type DeliveryPair = Record<Audience, Delivery>;

function deliveryKey(reference: string, audience: Audience) {
  // Share the provider key with the previous deployment during a rolling release.
  return `yacht-proposal/${reference}/${audience}`;
}

export async function saveEnquiry(services: Services, proposal: Enquiry, ip: string) {
  const preferred = proposal.preferred_yacht_id ? await resolveEnquiryYacht(proposal.preferred_yacht_id) : null;
  const saved = { ...proposal, preferred_yacht: preferred?.name ?? proposal.preferred_yacht, preferred_yacht_id: preferred?.id ?? null };
  const messages = proposalEmails(saved);
  return services.db.rpc("submit_charter_enquiry", {
    p_enquiry: saved,
    p_requester_hash: services.requesterHash(ip),
    p_payload_hash: createHash("sha256").update(JSON.stringify(proposal)).digest("hex"),
    p_broker_message: messages.broker,
    p_guest_message: messages.guest,
  }).abortSignal(AbortSignal.timeout(7_000));
}

function missingDelivery(status: unknown): Delivery {
  if (status === "accepted" || status === "failed" || status === "needs_review") return status;
  return "pending";
}

export async function deliverCharterNotification(services: Services, reference: string, audience: Audience): Promise<Delivery> {
  const { db, apiKey } = services;
  if (!apiKey) {
    const { data } = await db.from("charter_enquiry_notifications").select("outcome")
      .eq("reference", reference).eq("audience", audience).maybeSingle();
    return missingDelivery(data?.outcome);
  }

  const { data, error } = await db.rpc("claim_charter_notification", { p_reference: reference, p_audience: audience });
  if (error || !data) return "pending";
  if (!data.attempt) return missingDelivery(data.status);

  const routingReview = !approvedBookingsEnvelope(data.message, audience);
  let messageId: string | null = null;
  let rejected = false;
  try {
    const response = routingReview ? null : await sendResendEmail(apiKey, deliveryKey(reference, audience), data.message);
    if (response?.ok) {
      const message = await response.json();
      if (typeof message.id === "string" && message.id) messageId = message.id;
    }
    // A timeout, server error or idempotency conflict may follow acceptance.
    rejected = response !== null && [400, 401, 403, 404, 422, 429].includes(response.status);
  } catch {
    // Preserve the ambiguous attempt for idempotent replay or staff review.
  }

  const { data: outcome } = await db.rpc("finish_charter_notification", {
    p_reference: reference, p_audience: audience, p_attempt: data.attempt,
    p_message_id: messageId, p_rejected: rejected, p_routing_review: routingReview,
  });
  return missingDelivery(outcome);
}

export async function deliverEnquiry(services: Services, reference: string): Promise<DeliveryPair> {
  const [broker, guest] = await Promise.all(audiences.map(audience => deliverCharterNotification(services, reference, audience)));
  return { broker, guest };
}

export async function legacyEnquiryDelivery(services: Services, reference: string): Promise<DeliveryPair | null> {
  const { data, error } = await services.db.from("yacht_enquiries")
    .select("proposal_broker_email_id,proposal_guest_email_id")
    .eq("client_request_id", reference).is("enquiry_kind", null).not("proposal_requester_hash", "is", null).maybeSingle();
  if (error || !data) return null;
  return {
    broker: data.proposal_broker_email_id ? "accepted" : "needs_review",
    guest: data.proposal_guest_email_id ? "accepted" : "needs_review",
  };
}

export function pendingDelivery(): DeliveryPair {
  return { broker: "pending", guest: "pending" };
}

async function providerDelivery(apiKey: string | undefined, messageId: string | null) {
  if (!apiKey || !messageId) return null;
  try {
    const response = await fetch(`https://api.resend.com/emails/${encodeURIComponent(messageId)}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const { last_event: event } = await response.json();
    return ["sent", "delivered", "delivery_delayed", "bounced", "complained", "failed", "opened", "clicked", "scheduled", "queued"].includes(event) ? event : null;
  } catch {
    return null;
  }
}

export async function inspectEnquiryDelivery(services: Services, reference: string) {
  const { db, apiKey } = services;
  const { data, error } = await db.from("yacht_enquiries").select("created_at,enquiry_kind,proposal_broker_email_id,proposal_guest_email_id")
    .eq("client_request_id", reference).not("proposal_requester_hash", "is", null).maybeSingle();
  if (error || !data) return null;
  const queue = data.enquiry_kind ? await db.from("charter_enquiry_notifications").select("audience,outcome,first_attempt_at")
    .eq("reference", reference) : null;
  if (queue?.error) return null;
  const [broker, guest] = await Promise.all(audiences.map(async audience => {
    const messageId = data[deliveryColumns[audience]];
    const item = queue?.data.find(row => row.audience === audience);
    const since = data.enquiry_kind ? item?.first_attempt_at : data.created_at;
    const review = !data.enquiry_kind || (since && Date.now() - Date.parse(since) >= 23 * 60 * 60 * 1000);
    const outcome = messageId ? "accepted" : review ? "needs_review" : missingDelivery(item?.outcome);
    return { outcome, providerEvent: await providerDelivery(apiKey, messageId) };
  }));
  return { broker, guest };
}
