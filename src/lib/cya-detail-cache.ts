import "server-only";

import { setTimeout as delay } from "node:timers/promises";
import { unstable_cache } from "next/cache";
import { after } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { CyaApiError, getYachtDetail, withYachtPagePriority } from "@/lib/cya";
import { isBviPilotYacht, LOOMA_CYA_ID } from "@/lib/cya-pilot-yachts";

const REFRESH_AFTER_MS = 5 * 60_000;
const MAX_AGE_MS = 24 * 60 * 60_000;
const catalogueFields = [
  "yachtName", "yachtType", "viewyacht_show", "description", "main_image", "Images",
  "lenght", "length", "lenght_unit", "length_unit", "units", "beam", "draft", "pax", "cabins",
  "accommodations", "builder_name", "year_build", "refit", "flag", "cruising_speed", "max_speed",
  "yachtEngines", "seasonAreas",
] as const;

type Yacht = Record<string, unknown>;
type FixtureMode = "retry" | "warm" | "timeout" | "uncached" | null;
const FIXTURE_ID = "aaaaaaaaaaaaaaaaaaaaaaaa";
const LOOMA_ID = LOOMA_CYA_ID;

function fixtureMode(id: string, requested: unknown): FixtureMode {
  if (process.env.VERCEL_ENV !== "preview" || process.env.CYA_CACHE_PREVIEW_FIXTURE !== "1") {
    return null;
  }
  if (id === FIXTURE_ID) return requested === "warm" || requested === "uncached" ? requested : "timeout";
  if (id === LOOMA_ID && (requested === "timeout" || requested === "uncached")) return requested;
  return null;
}

function previewDatabase() {
  const preview = process.env.VERCEL_ENV === "preview"
    || (!process.env.VERCEL_ENV && process.env.CYA_CACHE_LOCAL_PREVIEW === "1");
  const url = process.env.CYA_CACHE_SUPABASE_URL;
  const key = process.env.CYA_CACHE_SUPABASE_KEY;
  if (!preview || process.env.CYA_DETAIL_CACHE_ENABLED !== "1" || !url || !key) return null;

  const gateway = process.env.VERCEL_ENV === "preview" && process.env.CYA_CACHE_EDGE_GATEWAY === "1"
    ? "cya-preview-cache" : undefined;
  return cacheDatabase(url, key, gateway);
}

function productionDatabase(id: string) {
  if (process.env.VERCEL_ENV !== "production" || process.env.CYA_LOOMA_CACHE_ENABLED !== "1" ||
    (id !== LOOMA_ID && !(process.env.CYA_BVI20_CACHE_ENABLED === "1" && isBviPilotYacht(id)))) {
    return null;
  }

  const url = process.env.CYA_LOOMA_CACHE_URL;
  const key = id === LOOMA_ID ? process.env.CYA_LOOMA_CACHE_TOKEN : process.env.CYA_BVI20_CACHE_TOKEN;
  return url && key ? cacheDatabase(url, key, id === LOOMA_ID ? "cya-looma-cache" : "cya-bvi20-cache") : null;
}

function cacheDatabase(url: string, key: string, gateway?: string) {
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: (input, init) => {
        const options = { ...init, cache: "no-store" as const, signal: AbortSignal.timeout(3_000) };
        if (!gateway) return fetch(input, options);
        const request = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
        const endpoint = new URL(`/functions/v1/${gateway}${request.pathname.slice("/rest/v1".length)}`, url);
        endpoint.search = request.search;
        return fetch(endpoint, {
          ...options,
          headers: { "content-type": "application/json", "x-cya-cache-token": key },
        });
      },
    },
  });
}

type Database = ReturnType<typeof cacheDatabase>;

async function liveDetail(id: string, fresh = false, fixture: FixtureMode = null, outerCache = false): Promise<Yacht> {
  const signal = AbortSignal.timeout(7_000);
  if (fixture === "warm") {
    return { id, yachtName: "Fixture Catamaran", yachtType: "catamaran", lenght: 60, units: "ft", pax: 10, cabins: 4 };
  }
  if (fixture && fixture !== "retry") {
    console.info("[cya-cache-preview-fixture] yacht detail stalled", { id, fixture });
    try {
      await delay(60_000, undefined, { signal });
    } catch {
      console.info("[cya-cache-preview-fixture] yacht detail timed out", { id, fixture, cause: signal.reason?.name });
      signal.throwIfAborted();
    }
  }
  let attempt = 0;
  const read = () => {
    if (fixture === "retry") {
      if (++attempt === 1) throw new TypeError("fetch failed");
      return liveDetail(id, false, "warm");
    }
    return withYachtPagePriority(() => getYachtDetail(id, signal, { fresh: fresh || outerCache }));
  };
  try {
    return await read();
  } catch (error) {
    // Only retry a foreground transport failure or transient gateway response.
    // Reuse the original deadline and CYA rate gate. cyaFetch owns 429 retries.
    const transient = (error instanceof TypeError && error.message === "fetch failed") ||
      (error instanceof CyaApiError && [502, 503, 504].includes(error.status) &&
        !error.retryAfterSeconds && error.code !== "missing_config" && error.code !== "invalid_base_url");
    if (fresh || signal.aborted || !transient) throw error;
    await delay(200 + Math.floor(Math.random() * 200), undefined, { signal });
    return read();
  }
}

function logFailure(id: string, stage: string, error: unknown) {
  const cause = error instanceof Error ? error.name : "DatabaseError";
  console.warn("[cya-detail-cache]", { yachtId: id, stage, cause });
}

async function refresh(db: Database, id: string, fixture: FixtureMode, background = false): Promise<Yacht> {
  const { data: token, error: claimError } = await db.rpc("claim_cya_detail_refresh", { yacht_id: id });
  if (claimError) {
    logFailure(id, "claim", claimError);
    if (background) throw claimError;
    return liveDetail(id, false, fixture);
  }
  if (!token) throw new CyaApiError("Yacht refresh is already queued.", 503, "refresh_pending");

  let yacht: Yacht | null;
  try {
    yacht = await liveDetail(id, true, fixture);
  } catch (error) {
    if (!(error instanceof CyaApiError) || error.status !== 404) throw error;
    yacht = null;
  }

  const withdrawn = !yacht || yacht.viewyacht_show === false;
  if (yacht && !withdrawn && (typeof yacht.yachtName !== "string" || !yacht.yachtName.trim()
    || (yacht.id != null && yacht.id !== id) || (yacht._id != null && yacht._id !== id)
    || yacht.viewyacht_show !== true)) {
    throw new CyaApiError("CYA returned an unverified yacht record.", 502, "invalid_yacht");
  }
  if (yacht && !withdrawn && isBviPilotYacht(id) && !bviPilotEligible(yacht)) {
    throw new CyaApiError("BVI pilot record no longer meets the selected BVI catamaran criteria.", 502, "pilot_ineligible");
  }
  // The BVI pilot retains the complete public detail document; the existing
  // LOOMA proof-of-concept keeps its smaller projected payload.
  const payload = withdrawn || !yacht ? null : isBviPilotYacht(id) ? yacht :
    Object.fromEntries(catalogueFields.map(field => [field, yacht[field]]));
  const { data: written, error } = await db.rpc("save_cya_detail_refresh", {
    yacht_id: id, refresh_token: token, listing: payload, is_withdrawn: withdrawn,
  });
  if (error || written !== true) {
    logFailure(id, "write", error ?? new Error("Refresh token expired before save"));
    throw new CyaApiError("Verified yacht snapshot could not be saved.", 503, "refresh_write_failed");
  }
  if (withdrawn || !yacht) throw new CyaApiError("Yacht not found.", 404, "yacht_not_found");
  return yacht;
}

function bviPilotEligible(yacht: Yacht): boolean {
  // Membership was confirmed from CYA's destination-filtered BVI catalogue
  // when the fixed 20 IDs were selected. The individual detail endpoint does
  // not consistently include that catalogue-area label; rejecting absent
  // seasonAreas here breaks a legitimate published yacht detail page.
  const type = typeof yacht.yachtType === "string" ? yacht.yachtType.trim().toLowerCase() : "";
  return type === "catamaran";
}

// Scheduler-only entrypoint. All refreshes claim a slot, fetch uncached CYA
// details, verify identity/publication/area and save with a matched lease token.
export async function refreshProductionPilotYacht(id: string): Promise<{
  id: string; status: "refreshed" | "withdrawn";
}> {
  const normalized = id.toLowerCase();
  const db = productionDatabase(normalized);
  if (!db) throw new CyaApiError("Production pilot cache is not enabled.", 503, "pilot_disabled");
  try {
    await refresh(db, normalized, null, true);
    return { id: normalized, status: "refreshed" };
  } catch (error) {
    if (error instanceof CyaApiError && error.status === 404) return { id: normalized, status: "withdrawn" };
    throw error;
  }
}

// Shared page detail lookup before admission to the per-instance request queue.
// A staggered bucket bounds freshness even if Next revalidates stale entries.
const sharedDetail = unstable_cache(async (id: string, bucket: number, simulation: boolean) => {
  if (simulation && process.env.VERCEL_ENV === "preview" && id === FIXTURE_ID) {
    console.info("[cya-preview-queue] cache miss", { bucket });
    return liveDetail(id, false, "warm");
  }
  const yacht = await liveDetail(id, false, null, true);
  if (!yacht || yacht.viewyacht_show === false) {
    throw new CyaApiError("Yacht not found.", 404, "yacht_not_found");
  }
  if (typeof yacht.yachtName !== "string" || !yacht.yachtName.trim() ||
      (yacht.id != null && yacht.id !== id) || (yacht._id != null && yacht._id !== id)) {
    throw new CyaApiError("Unverified yacht detail.", 502, "invalid_yacht");
  }
  return yacht;
}, ["mcc-public-yacht-detail-v1"], { revalidate: 300 });

const pending = new Map<string, Promise<Yacht>>();
function readCatalogue(id: string, simulation = false): Promise<Yacht> {
  const normalized = id.toLowerCase();
  const offset = parseInt(normalized.slice(-6), 16) % REFRESH_AFTER_MS;
  const bucket = Math.floor((Date.now() + offset) / REFRESH_AFTER_MS);
  const key = normalized + ":" + bucket + ":" + simulation;
  const inflight = pending.get(key);
  if (inflight) return inflight;
  const result = sharedDetail(normalized, bucket, simulation).finally(() => pending.delete(key));
  pending.set(key, result);
  return result;
}

export async function loadPreviewYachtDetail(id: string, fixtureRequest?: string): Promise<Yacht> {
  if (process.env.VERCEL_ENV === "preview" && id === FIXTURE_ID) {
    if (fixtureRequest === "queue") {
      const reads = Array.from({ length: 20 }, () => readCatalogue(id, true));
      if (!reads.every(read => read === reads[0])) throw new Error("Detail reads were not shared");
      return reads[0];
    }
    if (fixtureRequest === "offline") throw new CyaApiError("Preview upstream unavailable", 503, "preview_offline");
    if (fixtureRequest === "gone") throw new CyaApiError("Yacht not found.", 404, "yacht_not_found");
    if (fixtureRequest === "retry") return liveDetail(id, false, "retry");
  }
  const fixture = fixtureMode(id, fixtureRequest);
  if (fixture === "uncached") return liveDetail(id, false, fixture);
  const production = productionDatabase(id.toLowerCase());
  if (production) return id.toLowerCase() === LOOMA_ID
    ? loadLoomaDetail(production, id.toLowerCase())
    : loadBviPilotDetail(production, id.toLowerCase());
  const db = previewDatabase();
  if (!db) return fixture ? liveDetail(id, false, fixture) : readCatalogue(id);
  const yachtId = id.toLowerCase();
  const { data, error } = await db.from("cya_yacht_detail_cache")
    .select("payload,verified_at,withdrawn").eq("cya_id", yachtId).maybeSingle();
  if (error) {
    logFailure(yachtId, "read", error);
    return liveDetail(id, false, fixture);
  }

  const age = data?.verified_at ? Date.now() - Date.parse(data.verified_at) : Infinity;
  if (age < MAX_AGE_MS && (data?.payload || data?.withdrawn)) {
    if (age >= REFRESH_AFTER_MS) scheduleRefresh(db, yachtId, fixture);
    if (data?.withdrawn) throw new CyaApiError("Yacht not found.", 404, "yacht_not_found");
    return data?.payload;
  }
  return refresh(db, yachtId, fixture);
}

function scheduleRefresh(db: Database, id: string, fixture: FixtureMode = null) {
  after(async () => {
    try {
      await refresh(db, id, fixture, true);
    } catch (error) {
      if (error instanceof CyaApiError && (error.status === 404 || error.code === "refresh_pending")) return;
      logFailure(id, "refresh", error);
    }
  });
}

// Cache-first for the explicitly allowlisted BVI pilot, with a five-minute
// fresh window. On a temporary upstream failure only, a verified listing
// no older than 24 hours may be used as a last resort.
async function loadBviPilotDetail(db: Database, id: string): Promise<Yacht> {
  const { data, error } = await db.from("cya_yacht_detail_cache")
    .select("payload,verified_at,withdrawn").eq("cya_id", id).maybeSingle();
  if (error) {
    logFailure(id, "bvi_pilot_read", error);
    return liveDetail(id);
  }
  const age = data?.verified_at ? Date.now() - Date.parse(data.verified_at) : Infinity;
  if (age >= 0 && age < MAX_AGE_MS && data?.withdrawn) {
    throw new CyaApiError("Yacht not found.", 404, "yacht_not_found");
  }
  if (age >= 0 && age < REFRESH_AFTER_MS && data?.payload?.viewyacht_show === true &&
      bviPilotEligible(data.payload)) return data.payload;

  try {
    return await refresh(db, id, null);
  } catch (err) {
    if (err instanceof CyaApiError && err.code === "pilot_ineligible") {
      // Keep the yacht detail page usable if its type changes; do not cache it.
      return liveDetail(id);
    }
    if (err instanceof CyaApiError && (err.status === 404 || err.code === "invalid_yacht")) throw err;
    if (age >= 0 && age < MAX_AGE_MS && data?.payload?.viewyacht_show === true &&
        bviPilotEligible(data.payload)) {
      logFailure(id, "bvi_pilot_stale_served", err);
      return data.payload;
    }
    // No confirmed cached record is available. Let the established CYA path
    // determine the actual page result rather than fabricate a catalogue row.
    return liveDetail(id);
  }
}

async function loadLoomaDetail(db: Database, id: string): Promise<Yacht> {
  const snapshot = db.from("cya_yacht_detail_cache")
    .select("payload,verified_at,withdrawn").eq("cya_id", id).maybeSingle().then(result => {
      if (result.error) logFailure(id, "pilot_read", result.error);
      return result.data;
    });

  let yacht: Yacht;
  try {
    yacht = await liveDetail(id);
  } catch (error) {
    if (error instanceof CyaApiError && error.status === 404) {
      await recordWithdrawal(db, id);
      throw error;
    }

    const temporary = error instanceof CyaApiError
      ? error.status === 429 || error.status >= 500
      : error instanceof TypeError || (error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name));
    if (!temporary) throw error;

    const data = await snapshot;
    const age = data?.verified_at ? Date.now() - Date.parse(data.verified_at) : Infinity;
    if (age < MAX_AGE_MS && data?.withdrawn) {
      throw new CyaApiError("Yacht not found.", 404, "yacht_not_found");
    }
    if (age >= 0 && age < MAX_AGE_MS && data?.payload?.viewyacht_show === true) {
      logFailure(id, "pilot_stale_served", error);
      return data.payload;
    }
    logFailure(id, "pilot_no_fallback", error);
    throw error;
  }

  if (yacht.viewyacht_show === false) {
    await recordWithdrawal(db, id);
    throw new CyaApiError("Yacht not found.", 404, "yacht_not_found");
  }

  after(async () => {
    const data = await snapshot;
    if (!data?.verified_at || Date.now() - Date.parse(data.verified_at) >= REFRESH_AFTER_MS) {
      // Refresh from CYA directly so a Next fetch-cache hit cannot advance verification time.
      try {
        await refresh(db, id, null, true);
      } catch (error) {
        if (error instanceof CyaApiError && (error.status === 404 || error.code === "refresh_pending")) return;
        logFailure(id, "pilot_refresh", error);
      }
    }
  });
  return yacht;
}

async function recordWithdrawal(db: Database, id: string) {
  const { error } = await db.rpc("record_cya_detail_withdrawal", { yacht_id: id });
  if (error) logFailure(id, "pilot_withdrawal", error);
}
