import { retiredPages } from "@/lib/legacy-retired-pages";

export async function GET(_: Request, { params }: { params: Promise<{ category: string; number: string }> }) {
  const { category, number } = await params;
  const retired = /^[1-9]\d*$/.test(number) && Object.hasOwn(retiredPages, category) &&
    retiredPages[category].includes(Number(number));
  return new Response(retired ? "This archived catalogue page has been retired." : "Page not found.", {
    status: retired ? 410 : 404,
    headers: { "X-Robots-Tag": "noindex" },
  });
}
