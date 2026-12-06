"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { Menu, Phone, ChevronDown } from "lucide-react";
import { Title as SheetTitle } from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/Logo";
import { destinations } from "@/lib/data";
import { charterStyleHref, charterStyles } from "@/lib/charter-styles";
import { charterAttribution, proposalHref } from "@/lib/charter-attribution";
import { cruisingAreaForDestinationPath, enquiryPage, proposalPath } from "@/lib/charter-enquiry-fields";
import { trainingProgrammes } from "@/app/training/enquiry-options";

// Charter styles for menu
const charterStylesMenu = [
  ...charterStyles.map(({ slug, name }) => ({ id: slug, name, href: charterStyleHref(slug) })),
  { id: "bvi-cabin", name: "BVI Cabin Charters", href: "/bvi-cabin-charter" },
] as const;

// Map destination slugs to their dedicated page URLs
const destinationPages: Record<string, string> = {
  "british-virgin-islands": "/destinations/british-virgin-islands",
  "us-virgin-islands": "/destinations/us-virgin-islands",
  "st-martin": "/destinations/st-martin",
  "bahamas": "/destinations/bahamas",
  "antigua": "/destinations/antigua",
  "grenadines": "/destinations/grenadines",
};

function getDestinationLink(slug: string): string {
  return destinationPages[slug] || `/destinations/${slug}`;
}

function dedicatedEnquiryHref(path: string): string | undefined {
  if (path === "/training" || path === trainingProgrammes["day-skipper-st-martin"].path) return "#contact";
  if (Object.values(trainingProgrammes).some(programme => programme.path === path)) return "#enquire";
  if (path.startsWith("/training/")) return "/training#contact";

  if (path === "/ipanema-58-cabin-charter") return "/bvi-cabin-charter?yacht=ipanema-58#enquire";
  if (path === "/lagoon-620-cabin-charter") return "/bvi-cabin-charter?yacht=lagoon-620#enquire";
  if (path === "/sail-stay-bvi") return "#lets-start-planning";
  if (path.startsWith("/sail-stay-bvi/")) {
    const interest = encodeURIComponent(path.slice("/sail-stay-bvi/".length));
    return `/sail-stay-bvi?interest=${interest}#lets-start-planning`;
  }

  if (
    path === "/" || path === proposalPath.replace(/\/$/, "") || path === "/bvi-cabin-charter"
    || /^\/(?:charter-yachts|managed-yachts)\/[^/]+$/.test(path)
  ) return "#enquire";
}

function destinationForEnquiry(path: string) {
  if (path === "/top-5-hidden-gem-destinations-in-the-british-virgin-islands-for-your-next-yacht-charter"
    || path === "/history-of-the-british-virgin-islands-a-legacy-of-exploration-colonization-and-culture") return "british-virgin-islands";
  return cruisingAreaForDestinationPath(path);
}

export function Header({ compact = false }: { compact?: boolean } = {}) {
  const path = usePathname().replace(/\/$/, "") || "/";
  const dedicatedHref = dedicatedEnquiryHref(path);
  const destination = destinationForEnquiry(path);
  const [attributedProposal, setAttributedProposal] = useState<{ path: string; href: string }>();
  const initialParams = new URLSearchParams({ origin: enquiryPage(path) ?? "/" });
  if (destination) initialParams.set("destination", destination);
  const enquiryHref = dedicatedHref ?? (attributedProposal?.path === path
    ? attributedProposal.href
    : `${proposalPath}?${initialParams}#enquire`);

  useEffect(() => {
    if (dedicatedHref) return;
    const context = charterAttribution();
    setAttributedProposal({ path, href: proposalHref({
      ...context,
      cruising_area: destination ?? context.cruising_area,
      marketing_destination: context.marketing_destination ?? destination,
    }) + "#enquire" });
  }, [path, dedicatedHref, destination]);

  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleScroll = useCallback(() => {
    setIsScrolled(window.scrollY > 50);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? "bg-white/95 backdrop-blur-md shadow-sm" : "bg-transparent"}`}
      role="banner"
    >
      <div className="container mx-auto px-4 lg:px-8">
        <div className={`flex h-16 items-center justify-between ${compact ? "gap-3" : "lg:h-20"}`}>
          <Link href="/" className="flex items-center gap-2" aria-label="My Caribbean Charters - Home">
            <Logo variant={isScrolled ? "dark" : "light"} className={compact ? "!h-10 lg:!h-11" : ""} />
          </Link>

          <nav className={`hidden items-center lg:flex ${compact ? "gap-4 whitespace-nowrap xl:gap-6" : "gap-4 xl:gap-8"}`} role="navigation" aria-label="Main navigation">
            <div className="relative group">
              <Link
                href="/#charter-styles"
                className={`flex items-center gap-1 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EE9739] rounded-md px-2 py-1 ${isScrolled ? "text-[#061625] hover:text-[#EE9739]" : "text-white hover:text-white/80"}`}
              >
                Charter Styles <ChevronDown className="w-4 h-4" aria-hidden="true" />
              </Link>
              <div className="absolute top-full left-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-opacity">
                <div className="bg-white rounded-lg shadow-lg p-4 min-w-[200px]">
                  {charterStylesMenu.map((style) => (
                    <Link
                      key={style.id}
                      href={style.href}
                      className="block px-4 py-2 text-sm text-[#061625] hover:bg-gray-100 rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9739]"
                    >
                      {style.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative group">
              <button
                className={`flex items-center gap-1 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EE9739] rounded-md px-2 py-1 ${isScrolled ? "text-[#061625] hover:text-[#EE9739]" : "text-white hover:text-white/80"}`}
                aria-haspopup="true"
                aria-expanded="false"
              >
                Destinations <ChevronDown className="w-4 h-4" aria-hidden="true" />
              </button>
              <div className="absolute top-full left-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                <div className="bg-white rounded-lg shadow-lg p-4 min-w-[220px]" role="menu">
                  {destinations.map((dest) => (
                    <Link
                      key={dest.id}
                      href={getDestinationLink(dest.slug)}
                      className="block px-4 py-2 text-sm text-[#061625] hover:bg-gray-100 rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9739]"
                      role="menuitem"
                    >
                      {dest.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href="/charter-yachts"
              className={`text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EE9739] rounded-md px-2 py-1 ${isScrolled ? "text-[#061625] hover:text-[#EE9739]" : "text-white hover:text-white/80"}`}
            >
              All Charter Yachts
            </Link>

            <Link
              href="/managed-yachts"
              className={`text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EE9739] rounded-md px-2 py-1 ${isScrolled ? "text-[#061625] hover:text-[#EE9739]" : "text-white hover:text-white/80"}`}
            >
              Managed Yachts
            </Link>

            <Link
              href="/training"
              className={`text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EE9739] rounded-md px-2 py-1 ${isScrolled ? "text-[#061625] hover:text-[#EE9739]" : "text-white hover:text-white/80"}`}
            >
              Training
            </Link>

            <Link
              href="/charter-yacht-blog"
              prefetch={false}
              className={`text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EE9739] rounded-md px-2 py-1 ${isScrolled ? "text-[#061625] hover:text-[#EE9739]" : "text-white hover:text-white/80"}`}
            >
              Blog
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <a
              href="tel:+1-786-520-1558"
              className={`hidden md:flex items-center gap-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9739] rounded-md px-2 py-1 ${isScrolled ? "text-[#061625] hover:text-[#EE9739]" : "text-white hover:text-white/80"}`}
              aria-label="Call us at +1 786 520 1558"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className={compact ? "hidden whitespace-nowrap xl:inline" : undefined}>+1 (786) 520-1558</span>
            </a>
            <Button asChild className="hidden text-[#061625] sm:inline-flex">
              <Link href={enquiryHref}>Enquire Now</Link>
            </Button>

            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <button
                  className={`p-2 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9739] ${isScrolled ? "text-[#061625]" : "text-white"}`}
                  aria-label="Open navigation menu"
                  aria-expanded={isOpen}
                >
                  <Menu className="w-6 h-6" aria-hidden="true" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" aria-describedby={undefined} className="w-[300px] p-0">
                <SheetTitle className="sr-only">Site navigation</SheetTitle>
                <div className="flex flex-col h-full">
                  <div className="p-6 border-b">
                    <Logo variant="dark" />
                  </div>
                  <nav className="min-h-0 flex-1 overflow-y-auto p-6 space-y-6" role="navigation" aria-label="Mobile navigation">
                    <div>
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Charter Styles</h3>
                      {charterStylesMenu.map((style) => (
                        <Link
                          key={style.id}
                          href={style.href}
                          onClick={() => setIsOpen(false)}
                          className="block py-2 text-[#061625] hover:text-[#EE9739] transition-colors focus:outline-none focus-visible:underline"
                        >
                          {style.name}
                        </Link>
                      ))}
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Destinations</h3>
                      {destinations.map((dest) => (
                        <Link
                          key={dest.id}
                          href={getDestinationLink(dest.slug)}
                          onClick={() => setIsOpen(false)}
                          className="block py-2 text-[#061625] hover:text-[#EE9739] transition-colors focus:outline-none focus-visible:underline"
                        >
                          {dest.name}
                        </Link>
                      ))}
                    </div>
                    <div>
                      <Link
                        href="/charter-yachts"
                        onClick={() => setIsOpen(false)}
                        className="block py-2 text-[#061625] hover:text-[#EE9739] transition-colors font-semibold focus:outline-none focus-visible:underline"
                      >
                        All Charter Yachts
                      </Link>
                    </div>
                    <div>
                      <Link
                        href="/managed-yachts"
                        onClick={() => setIsOpen(false)}
                        className="block py-2 text-[#061625] hover:text-[#EE9739] transition-colors font-semibold focus:outline-none focus-visible:underline"
                      >
                        Managed Yachts
                      </Link>
                    </div>
                    <div>
                      <Link
                        href="/training"
                        onClick={() => setIsOpen(false)}
                        className="block py-2 text-[#061625] hover:text-[#EE9739] transition-colors font-semibold focus:outline-none focus-visible:underline"
                      >
                        Sailing Training
                      </Link>
                    </div>
                    <div>
                      <Link
                        href="/charter-yacht-blog"
                        prefetch={false}
                        onClick={() => setIsOpen(false)}
                        className="block py-2 text-[#061625] hover:text-[#EE9739] transition-colors font-semibold focus:outline-none focus-visible:underline"
                      >
                        Blog
                      </Link>
                    </div>
                  </nav>
                  <div className="p-6 border-t space-y-4">
                    <a
                      href="tel:+1-786-520-1558"
                      className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#061625] focus:outline-none focus-visible:underline"
                      aria-label="Call us at +1 786 520 1558"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" /> +1 (786) 520-1558
                    </a>
                    <Button asChild className="w-full text-[#061625]">
                      <Link href={enquiryHref} onClick={() => setIsOpen(false)}>Enquire Now</Link>
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
