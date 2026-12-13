// Only previously observed, zero-click WooCommerce pagination URLs.
const retiredPages: Record<string, readonly number[]> = {
  "catamaran": [3, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 21, 23, 25, 26, 28, 29, 30, 31, 32, 36, 41, 42, 43, 47],
  "gulet": [2],
  "motor": [3, 12, 15, 16, 31, 36, 43, 50, 52, 55, 56, 58, 59, 61, 62, 63, 67, 68, 69, 70, 71, 72, 74],
  "power-catamaran": [2, 3, 5],
  "sailing": [3, 4, 6, 11, 12, 17, 28, 29, 32, 34, 41, 51, 52, 80, 84, 87, 89, 92, 93, 94, 96],
};

export async function GET(_: Request, { params }: { params: Promise<{ category: string; number: string }> }) {
  const { category, number } = await params;
  const retired = /^[1-9]\d*$/.test(number) && Object.hasOwn(retiredPages, category) &&
    retiredPages[category].includes(Number(number));
  return new Response(retired ? "This archived catalogue page has been retired." : "Page not found.", {
    status: retired ? 410 : 404,
    headers: { "X-Robots-Tag": "noindex" },
  });
}
