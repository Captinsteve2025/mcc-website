import "server-only";

import { setTimeout as delay } from "node:timers/promises";
import { after } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { CyaApiError, getYachtDetail, withYachtPagePriority } from "@/lib/cya";

const REFRESH_AFTER_MS = 5 * 60_000;
const MAX_AGE_MS = 24 * 60 * 60_000;
const catalogueFields = [
  "yachtName", "yachtType", "viewyacht_show", "description", "main_image", "Images",
  "lenght", "length", "lenght_unit", "length_unit", "units", "beam", "draft", "pax", "cabins",
  "accommodations", "builder_name", "year_build", "refit", "flag", "cruising_speed", "max_speed",
  "yachtEngines", "seasonAreas",
] as const;

type Yacht = Record<string, unknown>;
type FixtureMode = "warm" | "timeout" | "uncached" | null;
const FIXTURE_ID = "aaaaaaaaaaaaaaaaaaaaaaaa";
const GRENADINES_TEST_ID = "69f33f20b5a1600bf78586e5";

function fixtureMode(id: string, requested: unknown): FixtureMode {
  if (process.env.VERCEL_ENV !== "preview" || process.env.CYA_CACHE_PREVIEW_FIXTURE !== "1") {
    return null;
  }
  if (id === FIXTURE_ID) return requested === "warm" || requested === "uncached" ? requested : "timeout";
  if (id === GRENADINES_TEST_ID && (requested === "timeout" || requested === "uncached")) return requested;
  return null;
}

function previewDatabase() {
  const preview = process.env.VERCEL_ENV === "preview"
    || (!process.env.VERCEL_ENV && process.env.CYA_CACHE_LOCAL_PREVIEW === "1");
  const url = process.env.CYA_CACHE_SUPABASE_URL;
  const key = process.env.CYA_CACHE_SUPABASE_KEY;
  if (!preview || process.env.CYA_DETAIL_CACHE_ENABLED !== "1" || !url || !key) return null;

  const useGateway = process.env.VERCEL_ENV === "preview" && process.env.CYA_CACHE_EDGE_GATEWAY === "1";
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: (input, init) => {
        const options = { ...init, cache: "no-store" as const, signal: AbortSignal.timeout(3_000) };
        if (!useGateway) return fetch(input, options);
        const request = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
        const endpoint = new URL("/functions/v1/cya-preview-cache" + request.pathname.slice("/rest/v1".length), url);
        endpoint.search = request.search;
        return fetch(endpoint, {
          ...options,
          headers: { "content-type": "application/json", "x-cya-cache-token": key },
        });
      },
    },
  });
}

type Database = NonNullable<ReturnType<typeof previewDatabase>>;

async function liveDetail(id: string, fresh = false, fixture: FixtureMode = null): Promise<Yacht> {
  const signal = AbortSignal.timeout(7_000);
  if (fixture === "warm") {
    return { id, yachtName: "Fixture Catamaran", yachtType: "catamaran", lenght: 60, units: "ft", pax: 10, cabins: 4 };
  }
  if (fixture) {
    console.info("[cya-cache-preview-fixture] yacht detail stalled", { id, fixture });
    try {
      await delay(60_000, undefined, { signal });
    } catch {
      console.info("[cya-cache-preview-fixture] yacht detail timed out", { id, fixture, cause: signal.reason?.name });
      signal.throwIfAborted();
    }
  }
  return withYachtPagePriority(() => getYachtDetail(id, signal, { fresh }));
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
    || (yacht.id != null && yacht.id !== id) || (yacht._id != null && yacht._id !== id))) {
    throw new CyaApiError("CYA returned an unverified yacht record.", 502, "invalid_yacht");
  }
  const payload = withdrawn || !yacht ? null : Object.fromEntries(catalogueFields.map(field => [field, yacht[field]]));
  const { error } = await db.rpc("save_cya_detail_refresh", {
    yacht_id: id, refresh_token: token, listing: payload, is_withdrawn: withdrawn,
  });
  if (error) logFailure(id, "write", error);
  if (withdrawn || !yacht) throw new CyaApiError("Yacht not found.", 404, "yacht_not_found");
  return yacht;
}

export async function loadPreviewYachtDetail(id: string, fixtureRequest?: string): Promise<Yacht> {
  const fixture = fixtureMode(id, fixtureRequest);
  if (fixture === "uncached") return liveDetail(id, false, fixture);
  const db = previewDatabase();
  if (!db) return liveDetail(id, false, fixture);
  const yachtId = id.toLowerCase();
  const { data, error } = await db.from("cya_yacht_detail_cache")
    .select("payload,verified_at,withdrawn").eq("cya_id", yachtId).maybeSingle();
  if (error) {
    logFailure(yachtId, "read", error);
    return liveDetail(id, false, fixture);
  }

  const age = data?.verified_at ? Date.now() - Date.parse(data.verified_at) : Infinity;
  if (age < MAX_AGE_MS && (data?.payload || data?.withdrawn)) {
    if (age >= REFRESH_AFTER_MS) {
      after(async () => {
        try {
          await refresh(db, yachtId, fixture, true);
        } catch (error) {
          if (error instanceof CyaApiError && (error.status === 404 || error.code === "refresh_pending")) return;
          logFailure(yachtId, "refresh", error);
        }
      });
    }
    if (data?.withdrawn) throw new CyaApiError("Yacht not found.", 404, "yacht_not_found");
    return data?.payload;
  }
  return refresh(db, yachtId, fixture);
}
