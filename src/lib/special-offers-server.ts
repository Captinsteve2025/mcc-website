import "server-only";
import { createClient } from "@supabase/supabase-js";
import { isIsolatedPreviewDatabase, isNonProductionVercel } from "./enquiry-environment";

export function getSpecialOffersConnection() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (isNonProductionVercel() && !isIsolatedPreviewDatabase(url)) return null;
  return { url, anonKey: key };
}

export async function getSpecialOffersStaff(token: string) {
  const connection = getSpecialOffersConnection();
  if (!connection || !token) return null;

  const supabase = createClient(connection.url, connection.anonKey, {
    accessToken: async () => token,
  });
  const { data, error } = await supabase.from("mcc_special_offer_staff").select("user_id").maybeSingle();
  // Supabase verifies the JWT and RLS exposes only its matching staff row.
  return error ? null : data;
}
