import { NextResponse, type NextRequest } from "next/server";

// The old quick-view selector is the only query value removed. Campaign
// parameters and remaining values go through to the destination.
function sailStayTarget(stay: string): string | undefined {
  switch (stay) {
    case "aquatic-odyssey": return "/charter-yachts/69f83c328ae166becdd09e57";
    case "mahana": return "/charter-yachts/69f83c318ae166becdd09e56";
    case "penny-jo": return "/charter-yachts/69f394ac3c03330912dce96e";
    case "songbird":
    case "nanny-cay-condo":
    case "frenchmans-paradise":
    case "island-spice": return `/sail-stay-bvi/${stay}`;
  }
}

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const stay = url.searchParams.getAll("mc_sail_stay").at(-1);
  const yachtDirectory = !stay && url.searchParams.getAll("mc_sail_stay_cat").at(-1) === "bvi-yachts";
  const destination = stay ? sailStayTarget(stay) : yachtDirectory ? "/managed-yachts" : undefined;
  if (!destination) return NextResponse.next();

  url.pathname = destination;
  url.searchParams.delete(yachtDirectory ? "mc_sail_stay_cat" : "mc_sail_stay");
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: [
    {
      source: "/",
      has: [{ type: "query", key: "mc_sail_stay", value: "(?:songbird|nanny-cay-condo|frenchmans-paradise|island-spice|aquatic-odyssey|mahana|penny-jo)" }],
    },
    {
      source: "/",
      has: [{ type: "query", key: "mc_sail_stay_cat", value: "bvi-yachts" }],
    },
  ],
};
