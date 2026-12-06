import { NextResponse } from "next/server";
import { MCC_BOOKINGS_EMAIL } from "@/lib/bookings-contact";
import { MCC_BOOKINGS_ENVELOPE } from "@/lib/bookings-email";
import { isNonProductionVercel } from "@/lib/enquiry-environment";
import { sendResendEmail } from "@/lib/resend-email";
import { trainingDetails, trainingProgrammes, type TrainingProgramme } from "@/app/training/enquiry-options";

const maxBodyLength = 16_384;
const referencePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const invalid = "Check your contact details and course selection, then try again.";
const unavailable = "We couldn’t send your training enquiry. Please try again or email our bookings team.";

function failure(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return failure(invalid, 403);
  }
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return failure(invalid, 415);
  }
  if (Number(request.headers.get("content-length")) > maxBodyLength) {
    return failure(invalid, 413);
  }

  const raw = await request.text().catch(() => "");
  if (Buffer.byteLength(raw, "utf8") > maxBodyLength) return failure(invalid, 413);

  let input: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return failure(invalid, 400);
    input = parsed as Record<string, unknown>;
  } catch {
    return failure(invalid, 400);
  }

  const { reference, programme: selection, source, consent, website } = input;
  if (typeof reference !== "string" || !referencePattern.test(reference)) return failure(invalid, 400);
  if (typeof website === "string" && website.trim()) return NextResponse.json({ reference });

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  if (
    !name || name.length > 160 || /[\r\n]/.test(name)
    || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || typeof selection !== "string" || !Object.hasOwn(trainingProgrammes, selection)
    || consent !== true
  ) {
    return failure(invalid, 400);
  }

  const programme = trainingProgrammes[selection as TrainingProgramme];
  // A programme page can only submit its own programme. The training hub can submit any option.
  if (source !== trainingProgrammes.general.path && source !== programme.path) return failure(invalid, 400);

  const details: string[] = [];
  for (const [key, label] of Object.entries(trainingDetails)) {
    const value = input[key];
    if (typeof value !== "string" || !value.trim()) continue;
    if (value.length > (key === "message" ? 2_000 : 240)) return failure(invalid, 400);
    const normalized = key === "message" ? value.trim() : value.replace(/[\r\n]+/g, " ").trim();
    details.push(`${label}: ${normalized}`);
  }

  // Preview reviews exercise navigation without writing to the bookings inbox.
  const apiKey = isNonProductionVercel() ? undefined : process.env.RESEND_API_KEY;
  if (!apiKey) return failure(unavailable, 503);

  try {
    const result = await sendResendEmail(apiKey, `training-enquiry/${reference}/broker`, {
      ...MCC_BOOKINGS_ENVELOPE,
      to: [MCC_BOOKINGS_EMAIL],
      subject: `MCC training enquiry: ${programme.label}`,
      text: [
        `Reference: ${reference}`,
        `Classification: ${programme.kind}`,
        `Programme: ${programme.label}`,
        `Source: ${source}`,
        `Name: ${name}`,
        `Email: ${email}`,
        "Consent to contact: Yes",
        ...details,
      ].join("\n"),
    });
    if (result.status === 429) return failure(unavailable, 503);
    if (result.ok) return NextResponse.json({ reference });
  } catch {
    // Keep the reference available for a safe provider retry after a network error.
  }

  return failure(unavailable, 502);
}
