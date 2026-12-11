import { NextResponse, type NextRequest } from "next/server";
import { cyaFetch, getYachtDetail, yachtSeasonAreaNames } from "@/lib/cya";
import { collectGallery, str } from "@/lib/yacht-detail";
import { getSpecialOfferYachtId, type CyaOfferSource } from "@/lib/special-offers";
import { getSpecialOffersStaff } from "@/lib/special-offers-server";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
  const token = /^Bearer (\S+)$/i.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!token || !(await getSpecialOffersStaff(token))) {
    return NextResponse.json({ error: "Staff access is required." }, { status: 403, headers: noStore });
  }

  const id = getSpecialOfferYachtId(request.nextUrl.searchParams.get("yacht") ?? "");
  if (!id) return NextResponse.json({ error: "Enter a valid MCC yacht link or CYA ID." }, { status: 400, headers: noStore });

  const [detail, specials] = await Promise.allSettled([
    getYachtDetail(id, AbortSignal.timeout(4500)),
    cyaFetch<{ specials?: unknown[] }>("/specials", { revalidate: 300, signal: AbortSignal.timeout(4500) }),
  ]);

  const record = detail.status === "fulfilled" ? detail.value : null;
  const name = str(record?.yachtName);
  const image = record ? collectGallery(record).find(item => item.src.startsWith("https://"))?.src : undefined;
  const rows = specials.status === "fulfilled" && Array.isArray(specials.value?.specials) ? specials.value.specials : null;
  const offers = (rows ?? []).flatMap((value) => {
    if (!value || typeof value !== "object") return [];
    const { yachtId, specialId, specialTitle, specialDetails, start_date, end_date } = value as Record<string, unknown>;
    if (str(yachtId)?.toLowerCase() !== id) return [];
    const title = str(specialTitle) ?? "";
    const details = str(specialDetails) ?? "";
    if (!title && !details) return [];
    return [{ id: str(specialId), title, details, start: str(start_date) ?? "", end: str(end_date) ?? "" }];
  });
  const result: CyaOfferSource = {
    yacht: record && name ? { name, area: yachtSeasonAreaNames(record).join(", "), image: image ?? null } : null,
    offers,
    feedAvailable: rows !== null,
  };
  return NextResponse.json(result, { headers: noStore });
}
