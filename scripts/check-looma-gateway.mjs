const production = process.env.VERCEL_ENV === "production";
if (!production) {
  console.log("[LOOMA gateway] skipped outside Vercel Production");
  process.exit(0);
}

const flag = process.env.CYA_LOOMA_CACHE_ENABLED;
const base = process.env.CYA_LOOMA_CACHE_URL;
const token = process.env.CYA_LOOMA_CACHE_TOKEN;
const expectedOrigin = "https://oevgmxspowdzulsuixrm.supabase.co";
if (flag !== "1") throw new Error("[LOOMA gateway] LOOMA pilot must be explicitly enabled");
if (!base || new URL(base).origin !== expectedOrigin || !token) {
  throw new Error("[LOOMA gateway] expected Production gateway configuration is missing");
}

const url = new URL("/functions/v1/cya-looma-cache/cya_yacht_detail_cache", expectedOrigin);
url.searchParams.set("select", "payload,verified_at,withdrawn");
url.searchParams.set("cya_id", "eq.69f33f20b5a1600bf78586e5");
const start = Date.now();
let response;
try {
  response = await fetch(url, {
    method: "GET",
    headers: { "x-cya-cache-token": token, "content-type": "application/json" },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8_000),
  });
} catch {
  throw new Error("[LOOMA gateway] authenticated GET did not complete");
}
if (!response.ok) throw new Error(`[LOOMA gateway] authenticated GET returned HTTP ${response.status}`);

const rows = await response.json().catch(() => null);
const row = Array.isArray(rows) && rows.length === 1 ? rows[0] : null;
const ageSeconds = Math.floor((Date.now() - Date.parse(row?.verified_at ?? "")) / 1_000);
if (row?.payload?.yachtName !== "LOOMA" || row.payload.viewyacht_show !== true ||
    row.withdrawn !== false || !Number.isFinite(ageSeconds) || ageSeconds < 0 || ageSeconds >= 86_400) {
  throw new Error("[LOOMA gateway] the verified, published LOOMA snapshot is absent or expired");
}

console.log(`[LOOMA gateway] authenticated GET HTTP ${response.status} in ${Date.now() - start} ms; yacht=LOOMA; verifiedAt=${new Date(row.verified_at).toISOString()}; ageSeconds=${ageSeconds}; warm=true; loomaPilotEnabled=true`);
