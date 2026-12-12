import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getRelatedCharterPages } from "@/lib/related-charter-pages";

export function RelatedCharterLinks({ path, className }: { path: string; className?: string }) {
  const links = getRelatedCharterPages(path);
  if (!links.length) return null;

  return (
    <nav aria-label="Related charter planning" className={className}>
      <h2 className="font-display text-2xl font-normal italic text-[#061625]">Explore related charter guides</h2>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
        {links.map(({ href, label }) => (
          <li key={href} className="max-w-full">
            <Link href={href} className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-semibold text-[#061625] underline decoration-[#D85F2D] underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#061625]">
              {label} <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
