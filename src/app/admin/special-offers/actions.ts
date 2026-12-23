"use server";

import { getSpecialOfferYachtId, type SpecialOffer, type SpecialOfferFields } from "@/lib/special-offers";
import { getSpecialOffersDatabase } from "@/lib/special-offers-server";

export async function saveSpecialOffer(form: SpecialOfferFields, revision: Pick<SpecialOffer, "id" | "updated_at"> | null) {
  const database = await getSpecialOffersDatabase();
  if (!database) return { error: "Staff access expired. Log in again before saving." };

  if (!form || ![form.yacht_id, form.yacht_name, form.cruising_area, form.headline, form.badge, form.terms]
    .every(value => typeof value === "string")) {
    return { error: "The offer fields could not be read. Reload before trying again." };
  }
  const yachtId = getSpecialOfferYachtId(form.yacht_id);
  if (!yachtId) return { error: "Enter a valid MCC yacht link or CYA yacht ID." };

  const record: SpecialOfferFields = {
    yacht_id: yachtId,
    yacht_name: form.yacht_name.trim(),
    cruising_area: form.cruising_area.trim(),
    image_url: form.image_url,
    cya_special_id: form.cya_special_id,
    headline: form.headline.trim(),
    badge: form.badge.trim(),
    terms: form.terms.trim(),
    booking_deadline: form.booking_deadline,
    travel_start: form.travel_start,
    travel_end: form.travel_end,
    on_homepage: form.on_homepage,
    on_crewed_page: form.on_crewed_page,
    on_yacht_page: form.on_yacht_page,
    status: form.status,
  };

  const table = database.from("mcc_special_offers");
  const write = revision
    ? table.update(record).eq("id", revision.id).eq("updated_at", revision.updated_at)
    : table.insert(record);
  const result = await write.select("*").maybeSingle();
  if (result.error) return { error: "The offer could not be saved. Check the fields and try again." };
  if (!result.data) return { error: "This offer changed or your access expired. Reload before trying again." };
  return { offer: result.data as SpecialOffer };
}

export async function deleteSpecialOffer(revision: Pick<SpecialOffer, "id" | "updated_at">) {
  const database = await getSpecialOffersDatabase();
  if (!database) return { error: "Staff access expired. Sign in again." };
  const { data, error } = await database.from("mcc_special_offers")
    .delete().eq("id", revision.id).eq("updated_at", revision.updated_at)
    .select("id").maybeSingle();
  if (error) return { error: "Delete failed. You can archive this offer instead." };
  if (!data) return { error: "Offer changed or deletion is unavailable. Reload and check the saved offer." };
  return { error: null };
}
