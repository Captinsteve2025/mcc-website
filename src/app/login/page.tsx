import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createSpecialOffersClient, getSpecialOffersDatabase } from "@/lib/special-offers-server";
import { signIn } from "./actions";

export const metadata: Metadata = {
  title: "Log in | My Caribbean Charters",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await getSpecialOffersDatabase()) redirect("/admin/special-offers");
  const { error } = await searchParams;

  return (
    <div className="min-h-screen bg-[#F8F7F4] px-4 py-12 text-[#061625]">
      <div className="mx-auto max-w-sm rounded-xl border border-[#061625]/15 bg-white p-6">
        <h1 className="mb-3 font-display text-3xl">Log in</h1>
        {createSpecialOffersClient() ? (
          <form action={signIn} className="space-y-4">
            <p className="text-sm">Staff access</p>
            <label className="block text-sm font-medium">
              Email
              <Input className="mt-1" required name="email" type="email" maxLength={254} autoComplete="username" />
            </label>
            <label className="block text-sm font-medium">
              Password
              <Input className="mt-1" required name="password" type="password" maxLength={1024} autoComplete="current-password" />
            </label>
            {error && <p role="alert" className="text-sm">Unable to log in. Check your staff credentials and access.</p>}
            <Button type="submit">Log in</Button>
          </form>
        ) : (
          <p className="text-sm">Staff sign-in is unavailable in this environment.</p>
        )}
      </div>
    </div>
  );
}
