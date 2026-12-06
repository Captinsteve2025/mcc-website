import { permanentRedirect } from "next/navigation";
import { charterStyleHref } from "@/lib/charter-styles";

export default async function SailStayRedirect({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    for (const entry of Array.isArray(value) ? value : [value]) {
      if (entry !== undefined) query.append(key, entry);
    }
  }

  const destination = charterStyleHref("sail-stay");
  const search = query.toString();
  permanentRedirect(search ? `${destination}?${search}` : destination);
}
