import { permanentRedirect } from "next/navigation";

export default async function BahamasDestinationRedirect({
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

  const search = query.toString();
  permanentRedirect(search ? `/the-bahamas?${search}` : "/the-bahamas");
}
