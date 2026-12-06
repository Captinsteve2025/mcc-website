import { permanentRedirect } from "next/navigation";

export default async function LegacyUSVirginIslandsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (Array.isArray(value)) {
      for (const item of value) query.append(key, item);
    } else if (value !== undefined) {
      query.set(key, value);
    }
  }

  const search = query.toString();
  permanentRedirect(search ? `/us-virgin-islands?${search}` : "/us-virgin-islands");
}
