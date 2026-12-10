import { isIP } from "node:net";
import { NextResponse } from "next/server";
import { prepareMetaLead } from "@/lib/meta-server";
import { deliverEnquiry, legacyEnquiryDelivery, enquiryServices, pendingDelivery, saveEnquiry, validateEnquiry } from "@/lib/charter-enquiry";

export const runtime = "nodejs";
export const maxDuration = 30;

const limit = 16_384;
const headers = { "Cache-Control": "no-store" };
const invalid = "Please check your details and try again.";

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  let bytes = 0;
  let body = "";
  const decoder = new TextDecoder();
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) return JSON.parse(body + decoder.decode());
      bytes += chunk.value.byteLength;
      if (bytes > limit) {
        await reader.cancel();
        return "too_large";
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  if (process.env.CHARTER_ENQUIRY_INTAKE_PAUSED === "true") {
    return NextResponse.json({ error: "Proposal intake is temporarily unavailable." }, { status: 503, headers });
  }

  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "Please submit from the charter enquiry form." }, { status: 403, headers });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return NextResponse.json({ error: invalid }, { status: 415, headers });
  }

  const body = await readBody(request).catch(() => null);
  if (body === "too_large") return NextResponse.json({ error: "This request is too large." }, { status: 413, headers });
  const enquiry = body && typeof body === "object" && !Array.isArray(body) ? validateEnquiry(body) : null;
  if (!enquiry) return NextResponse.json({ error: invalid }, { status: 400, headers });

  const services = enquiryServices();
  if (!services) return NextResponse.json({ error: "Proposal intake is temporarily unavailable." }, { status: 503, headers });
  const source = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const ip = isIP(source) ? source.toLowerCase() : "unknown";
  let status;
  try {
    const result = await saveEnquiry(services, enquiry, ip);
    if (!result.error) status = result.data;
  } catch {
    // A lost database response can be replayed using the same reference.
  }

  if (status === "rate_limited") return NextResponse.json({ error: "Too many requests. Please try again later." }, {
    status: 429, headers: { ...headers, "Retry-After": "3600" },
  });
  if (status === "conflict") return NextResponse.json({ error: "This reference belongs to a different enquiry." }, { status: 409, headers });
  if (status !== "saved" && status !== "replayed" && status !== "legacy") {
    console.error("[charter-enquiry] could not confirm persistence");
    return NextResponse.json({ error: "We couldn’t confirm receipt. Please try again." }, { status: 503, headers });
  }

  const reference = enquiry.client_request_id;
  const meta = status === "saved" ? prepareMetaLead(request, "charter-enquiry", reference) : undefined;
  meta?.schedule();
  const delivery = await (status === "legacy" ? legacyEnquiryDelivery(services, reference) : deliverEnquiry(services, reference))
    .catch(() => null) ?? pendingDelivery();
  const emailPending = delivery.broker !== "accepted" || delivery.guest !== "accepted";
  return NextResponse.json({
    saved: true,
    reference,
    metaEventId: meta?.id,
    emailPending,
    brokerEmailPending: enquiry.enquiry_kind === "cabin" ? delivery.broker !== "accepted" : undefined,
  }, { status: emailPending ? 202 : 200, headers });
}
