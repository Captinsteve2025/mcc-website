import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { CyaApiError } from "@/lib/cya";
import { refreshProductionPilotYacht } from "@/lib/cya-detail-cache";
import { BVI_PILOT_IDS, LOOMA_CYA_ID } from "@/lib/cya-pilot-yachts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 90;

// Vercel Cron sends Authorization: Bearer CRON_SECRET only on Production.
// No user-facing trigger, no generic yacht IDs and no client-visible token.
function authorized(request: Request): boolean {
  const expected = process.env.CRON_SECRET;
  const provided = request.headers.get("authorization");
  if (!expected || !provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(`Bearer ${expected}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  if (process.env.VERCEL_ENV !== "production") {
    return NextResponse.json({ error: "Production only" }, { status: 404 });
  }
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (process.env.CYA_LOOMA_CACHE_ENABLED !== "1") {
    return NextResponse.json({ error: "LOOMA pilot disabled" }, { status: 503 });
  }

  // Vercel cron runs every 3 hours. LOOMA is verified every run; each
  // BVI pilot yacht is refreshed at least once per 12-hour rotation.
  // Batches of five bound CYA traffic and keep the function under 90s.
  const slot = Math.floor(Date.now() / (3 * 60 * 60_000)) % 4;
  const batch = BVI_PILOT_IDS.slice(slot * 5, slot * 5 + 5);
  const ids = process.env.CYA_BVI20_CACHE_ENABLED === "1"
    ? [LOOMA_CYA_ID, ...batch] : [LOOMA_CYA_ID];
  const outcomes: Array<{ id: string; result: string }> = [];
  for (const [index, id] of ids.entries()) {
    if (index > 0) {
      // The database's global rate gate grants one refresh claim every 3s.
      // Keep enough margin to avoid two refreshes racing for the same slot.
      await delay(3_500);
    }
    try {
      const result = await refreshProductionPilotYacht(id);
      outcomes.push({ id, result: result.status });
    } catch (error) {
      const message = error instanceof Error ? error.name : "UnknownError";
      console.error("[cya-pilot-refresh]", {
        id, status: "failed", cause: message,
        ...(error instanceof CyaApiError && { httpStatus: error.status,
          code: error.code && /^[a-z_]{1,48}$/.test(error.code) ? error.code : undefined }),
      });
      outcomes.push({ id, result: "failed" });
    }
  }
  const failed = outcomes.filter(item => item.result === "failed").length;
  const withdrawn = outcomes.filter(item => item.result === "withdrawn").length;
  console.info("[cya-pilot-refresh]", {
    total: ids.length, failed, withdrawn, refreshed: ids.length - failed - withdrawn,
    bviFleet: ids.length > 1 ? BVI_PILOT_IDS.length : 0, bviBatch: ids.length - 1,
    rotationSlot: slot + 1, rotationSlots: 4, loomaIncluded: true,
    refreshedIds: outcomes.filter(item => item.result === "refreshed").map(item => item.id),
  });
  return NextResponse.json({
    status: failed ? "partial_failure" : "ok",
    total: ids.length,
    refreshed: ids.length - failed - withdrawn,
    withdrawn,
    failed,
    outcomes,
  }, { status: failed ? 503 : 200, headers: { "Cache-Control": "no-store" } });
}
