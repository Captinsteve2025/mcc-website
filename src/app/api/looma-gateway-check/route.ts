import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.VERCEL_ENV !== "preview") return new NextResponse(null, { status: 404 });

  const gateway = new URL("https://oevgmxspowdzulsuixrm.supabase.co/functions/v1/cya-looma-cache/cya_yacht_detail_cache");
  gateway.searchParams.set("cya_id", "eq.69f33f20b5a1600bf78586e5");
  gateway.searchParams.set("select", "payload,verified_at,withdrawn");
  const start = Date.now();
  try {
    const response = await fetch(gateway, { cache: "no-store", signal: AbortSignal.timeout(8_000) });
    await response.body?.cancel();
    return NextResponse.json({
      environment: "preview",
      gatewayHttpStatus: response.status,
      elapsedMs: Date.now() - start,
    }, { status: response.status === 401 ? 200 : 502, headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Vercel could not reach the gateway." }, { status: 502 });
  }
}
