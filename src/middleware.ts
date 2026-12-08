import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const stay = url.searchParams.getAll("mc_sail_stay").at(-1);
  if (!stay) return NextResponse.next();
  url.pathname = `/sail-stay-bvi/${stay}`;
  url.searchParams.delete("mc_sail_stay");
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: [{
    source: "/",
    has: [{ type: "query", key: "mc_sail_stay", value: "(?:songbird|nanny-cay-condo|frenchmans-paradise|island-spice)" }],
  }],
};
