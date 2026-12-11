import type { Metadata } from "next";
import { getSpecialOffersConnection } from "@/lib/special-offers-server";
import { SpecialOffersEditor } from "./SpecialOffersEditor";

export const metadata: Metadata = {
  title: "Special Offers Admin",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default function SpecialOffersAdminPage() {
  const connection = getSpecialOffersConnection();

  return (
    <div className="min-h-screen bg-[#F8F7F4] px-4 py-8 text-[#061625] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-6 font-display text-3xl sm:text-4xl">Special Offers Admin</h1>
        {connection ? (
          <SpecialOffersEditor {...connection} />
        ) : (
          <p>The staff editor is unavailable in this environment.</p>
        )}
      </div>
    </div>
  );
}
