import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/login/actions";
import type { SpecialOffer } from "@/lib/special-offers";
import { getSpecialOffersDatabase } from "@/lib/special-offers-server";
import { SpecialOffersEditor } from "./SpecialOffersEditor";

export const metadata: Metadata = {
  title: "Special Offers Admin",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function SpecialOffersAdminPage() {
  const database = await getSpecialOffersDatabase();
  if (!database) redirect("/login");

  const { data, error } = await database.from("mcc_special_offers").select("*").order("updated_at", { ascending: false });

  return (
    <div className="min-h-screen bg-[#F8F7F4] px-4 py-8 text-[#061625] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl sm:text-4xl">Special Offers Admin</h1>
          <form action={signOut}><Button type="submit" variant="outline">Sign out</Button></form>
        </div>
        {error ? <p role="alert">Saved offers could not be loaded. Try again shortly.</p> : (
          <SpecialOffersEditor initialOffers={data as SpecialOffer[]} />
        )}
      </div>
    </div>
  );
}
