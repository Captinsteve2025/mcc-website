import "server-only";

import { createHash, createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { cabinBookingEmail } from "@/app/bvi-cabin-charter/calendar";
import { cabinYachts } from "@/app/bvi-cabin-charter/yachts";
import { guestRequestReceipt } from "@/lib/guest-request-email";
import { HOLD_BOOKINGS_EMAIL as bookingsEmail } from "@/lib/hold-request";
import { campaignAttribution, charterTypes, cruisingAreas, enquiryPage, isCharterType, isCruisingArea } from "./charter-enquiry-fields";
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
  const dates = field("preferred_dates");
  const phone = field("phone");
  const occasion = field("special_occasion");
  const notes = field("additional_requests");
  const guests = body.guest_count;
  const budget = body.budget_usd ?? null;
  const area = body.cruising_area;
  const charterType = body.charter_type;

  if (
    !enquiryReferencePattern.test(id) || (body.enquiry_kind != null && body.enquiry_kind !== kind) ||
    (general ? Boolean(slug || yacht || cyaId) : !slug || !yacht) || slug.length > 100 || yacht.length > 100 ||
    cyaId.length > 64 || !name || name.length > 120 || email.length > 254 || !emailPattern.test(email) ||
    !dates || dates.length > 200 || (phone && (phone.length < 5 || phone.length > 40)) ||
    occasion.length > 200 || notes.length > 2000 ||
    typeof guests !== "number" || !Number.isInteger(guests) || guests < 1 || guests > 100 ||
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
    flexible_dates: body.flexible_dates === true,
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
  } as const;
}

type Enquiry = NonNullable<ReturnType<typeof validateEnquiry>>;
type LegacyEnquiry = Pick<Enquiry, "client_request_id" | "yacht_slug" | "yacht_name" | "cya_yacht_id" | "full_name" |
  "email" | "phone" | "preferred_dates" | "flexible_dates" | "guest_count" | "special_occasion" | "additional_requests"> &
  { created_at: string; proposal_broker_email_id: string | null; proposal_guest_email_id: string | null };

function proposalEmail(proposal: LegacyEnquiry | Enquiry, audience: Audience, legacy = false): Email {
  const cabin = proposal.yacht_slug === "bvi-cabin-charter";
  const recipient = cabin ? cabinBookingEmail : bookingsEmail;
  const details = [
    proposal.yacht_name && `Yacht: ${proposal.yacht_name}`,
    `Preferred dates: ${proposal.preferred_dates}${proposal.flexible_dates ? " (flexible)" : ""}`,
    `Guests: ${proposal.guest_count}`,
  ].filter(Boolean).join("\n");
  const reference = `Reference: ${proposal.client_request_id}`;
  const broker = audience === "broker";

  return {
    from: `My Caribbean Charters <${bookingsEmail}>`,
    reply_to: recipient,
    to: [broker ? recipient : proposal.email],
    subject: broker
      ? cabin ? "New BVI cabin charter request" : "New charter proposal request"
      : "We received your charter proposal request",
    text: (broker ? [
      details,
      ...(!legacy && "enquiry_kind" in proposal ? [
        `Enquiry: ${proposal.enquiry_kind}`,
        proposal.cruising_area && `Cruising area: ${cruisingAreas[proposal.cruising_area]}`,
        proposal.charter_type && `Charter type: ${charterTypes[proposal.charter_type]}`,
        proposal.budget_usd && `Budget (USD): ${proposal.budget_usd}`,
        proposal.originating_page && `Originating page: ${proposal.originating_page}`,
        proposal.submission_page && `Submission page: ${proposal.submission_page}`,
      ] : []),
      `Guest: ${proposal.full_name} <${proposal.email}>`,
      proposal.phone && `Telephone or WhatsApp: ${proposal.phone}`,
      proposal.special_occasion && `Special occasion: ${proposal.special_occasion}`,
      proposal.additional_requests && `Additional requests: ${proposal.additional_requests}`,
      proposal.cya_yacht_id && `CYA yacht ID: ${proposal.cya_yacht_id}`,
      reference,
    ] : [
      `Hello ${proposal.full_name},`,
      "Thank you for getting in touch with My Caribbean Charters.",
      details,
      "Our charter team will check availability and contact you about your personalized proposal. Your dates are subject to confirmation.",
      reference,
    ]).filter(Boolean).join("\n\n"),
  };
}

function guestReceipt(proposal: Enquiry | LegacyEnquiry) {
  const area = "cruising_area" in proposal ? proposal.cruising_area : null;
  return guestRequestReceipt({
    kind: "proposal",
    fullName: proposal.full_name,
    yachtName: proposal.yacht_name ?? undefined,
    cruisingArea: area ? cruisingAreas[area] : undefined,
    dates: proposal.preferred_dates + (proposal.flexible_dates && proposal.preferred_dates !== "Flexible dates" ? " (flexible)" : ""),
    guests: proposal.guest_count,
    reference: proposal.client_request_id,
  });
}

export function enquiryServices() {
  const preview = process.env.VERCEL_ENV === "preview" || process.env.VERCEL_TARGET_ENV === "preview" || (process.env.VERCEL === "1" && process.env.VERCEL_ENV !== "production");
  const url = preview ? process.env.PREVIEW_ENQUIRY_SUPABASE_URL : process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = preview ? process.env.PREVIEW_ENQUIRY_SUPABASE_SERVICE_ROLE_KEY : process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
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
  return services.db.rpc("submit_charter_enquiry", {
    p_enquiry: proposal,
    p_requester_hash: services.requesterHash(ip),
    p_payload_hash: createHash("sha256").update(JSON.stringify(proposal)).digest("hex"),
    p_broker_message: proposalEmail(proposal, "broker"),
    p_guest_message: { ...proposalEmail(proposal, "guest"), ...guestReceipt(proposal) },
  });
}

function missingDelivery(status: unknown): Delivery {
  if (status === "accepted" || status === "failed" || status === "needs_review") return status;
  return "pending";
}

async function deliver(services: Services, reference: string, audience: Audience): Promise<Delivery> {
  const { db, apiKey } = services;
  if (!apiKey) {
    const { data } = await db.from("charter_enquiry_notifications").select("outcome")
      .eq("reference", reference).eq("audience", audience).maybeSingle();
    return missingDelivery(data?.outcome);
  }

  const { data, error } = await db.rpc("claim_charter_notification", { p_reference: reference, p_audience: audience });
  if (error || !data) return "pending";
  if (!data.attempt) return missingDelivery(data.status);

  let messageId: string | null = null;
  let rejected = false;
  try {
    const response = await sendResendEmail(apiKey, deliveryKey(reference, audience), data.message);
    if (response.ok) {
      const message = await response.json();
      if (typeof message.id === "string" && message.id) messageId = message.id;
    }
    // A timeout, server error or idempotency conflict may follow acceptance.
    rejected = [400, 401, 403, 404, 422, 429].includes(response.status);
  } catch {
    // Preserve the ambiguous attempt for idempotent replay or staff review.
  }

  const { data: outcome } = await db.rpc("finish_charter_notification", {
    p_reference: reference, p_audience: audience, p_attempt: data.attempt,
    p_message_id: messageId, p_rejected: rejected,
  });
  return missingDelivery(outcome);
}

export async function deliverEnquiry(services: Services, reference: string): Promise<DeliveryPair> {
  const [broker, guest] = await Promise.all(audiences.map(audience => deliver(services, reference, audience)));
  return { broker, guest };
}

export async function deliverLegacyEnquiry(services: Services, reference: string): Promise<DeliveryPair | null> {
  const { data, error } = await services.db.from("yacht_enquiries")
    .select("client_request_id,yacht_slug,yacht_name,cya_yacht_id,full_name,email,phone,preferred_dates,flexible_dates,guest_count,special_occasion,additional_requests,created_at,proposal_broker_email_id,proposal_guest_email_id")
    .eq("client_request_id", reference).is("enquiry_kind", null).not("proposal_requester_hash", "is", null).maybeSingle();
  if (error || !data) return null;
  const record = data as LegacyEnquiry;
  const [broker, guest] = await Promise.all(audiences.map(async (audience): Promise<Delivery> => {
    const column = deliveryColumns[audience];
    if (record[column]) return "accepted";
    if (Date.now() - Date.parse(record.created_at) >= 23 * 60 * 60 * 1000) return "needs_review";
    const apiKey = services.apiKey;
    if (!apiKey) return "pending";
    try {
      const email = proposalEmail(record, audience, true);
      const receipt = audience === "guest" ? { ...email, ...guestReceipt(record) } : email;
      const response = await sendResendEmail(apiKey, deliveryKey(reference, audience), receipt, audience === "guest" ? email : undefined);
      if (!response.ok) return "pending";
      const message = await response.json();
      if (typeof message.id !== "string" || !message.id) return "pending";
      const { error: updateError } = await services.db.from("yacht_enquiries")
        .update({ [column]: message.id }).eq("client_request_id", reference).is(column, null);
      return updateError ? "pending" : "accepted";
    } catch {
      return "pending";
    }
  }));
  return { broker, guest };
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
    const outcome = messageId ? "accepted" : since && Date.now() - Date.parse(since) >= 23 * 60 * 60 * 1000
      ? "needs_review" : missingDelivery(item?.outcome);
    return { outcome, providerEvent: await providerDelivery(apiKey, messageId) };
  }));
  return { broker, guest };
}
