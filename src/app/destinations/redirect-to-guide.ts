import { permanentRedirect } from "next/navigation";

type SearchParameters = Record<string, string | string[] | undefined>;

export async function redirectToGuide(path: string, searchParams: Promise<SearchParameters>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    for (const entry of Array.isArray(value) ? value : [value]) {
      if (entry !== undefined) query.append(key, entry);
    }
  }

  const search = query.toString();
  permanentRedirect(search ? `${path}?${search}` : path);
}
