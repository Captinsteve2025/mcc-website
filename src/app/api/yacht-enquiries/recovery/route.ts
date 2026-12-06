import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { isNonProductionVercel } from "@/lib/enquiry-environment";
import { deliverEnquiry, legacyEnquiryDelivery, enquiryReferencePattern, enquiryServices, inspectEnquiryDelivery } from "@/lib/charter-enquiry";

export const runtime = "nodejs";
export const maxDuration = 30;

const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const token = isNonProductionVercel() ? process.env.PREVIEW_ENQUIRY_RECOVERY_TOKEN : process.env.CHARTER_ENQUIRY_RECOVERY_TOKEN;
  const expected = Buffer.from(token ?? "");
  const authorization = request.headers.get("authorization") ?? "";
  const supplied = Buffer.from(authorization.startsWith("Bearer ") ? authorization.slice(7) : "");
  if (!expected.length || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401, headers });
  }

  const reference = request.headers.get("x-enquiry-reference")?.trim().toLowerCase() ?? "";
  if (!enquiryReferencePattern.test(reference)) return NextResponse.json({ error: "Invalid reference." }, { status: 400, headers });

  const action = request.headers.get("x-enquiry-action") ?? "retry";
  if (action !== "inspect" && action !== "retry") return NextResponse.json({ error: "Invalid action." }, { status: 400, headers });

  const services = enquiryServices();
  if (!services) return NextResponse.json({ error: "Recovery is temporarily unavailable." }, { status: 503, headers });

  try {
    const { data, error } = await services.db.from("yacht_enquiries").select("enquiry_kind")
      .eq("client_request_id", reference).not("proposal_requester_hash", "is", null).maybeSingle();
    if (error) return NextResponse.json({ error: "Recovery is temporarily unavailable." }, { status: 503, headers });
    if (!data) return NextResponse.json({ error: "Enquiry not found." }, { status: 404, headers });

    const delivery = action === "inspect" ? await inspectEnquiryDelivery(services, reference)
      : data.enquiry_kind ? await deliverEnquiry(services, reference) : await legacyEnquiryDelivery(services, reference);
    if (delivery) return NextResponse.json({ reference, delivery }, { headers });
  } catch {
    // Leave the pending notification eligible for later recovery.
  }
  return NextResponse.json({ error: "Recovery is temporarily unavailable." }, { status: 503, headers });
}
