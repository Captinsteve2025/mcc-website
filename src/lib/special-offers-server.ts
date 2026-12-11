import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { isIsolatedPreviewDatabase, isNonProductionVercel } from "./enquiry-environment";

export const staffSessionCookie = "__Host-mcc-portal-session";

export function createSpecialOffersClient(token?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (isNonProductionVercel() && !isIsolatedPreviewDatabase(url)) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    ...(token ? { accessToken: async () => token } : {}),
  });
}

export async function getSpecialOffersDatabase(token?: string) {
  const accessToken = token ?? (await cookies()).get(staffSessionCookie)?.value;
  if (!accessToken) return null;

  const database = createSpecialOffersClient(accessToken);
  if (!database) return null;
  const { data, error } = await database.from("mcc_special_offer_staff").select("user_id").maybeSingle();

  // Supabase verifies the JWT and RLS exposes only its matching staff row.
  return !error && data ? database : null;
}
