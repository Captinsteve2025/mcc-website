import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ConciergeTrigger } from "@/components/concierge/CharterConcierge";

// Match the container, card borders and grid gaps. Regenerate with scripts/homepage-photos.mjs.
const cardSizes = "(min-width: 1536px) 356px, (min-width: 1280px) 292px, (min-width: 1024px) 484px, (min-width: 768px) 356px, (min-width: 640px) 292px, calc(100vw - 34px)";

const charterFits = [
  {
    name: "Families",
    advice: "Start with an all-inclusive crewed yacht. Ask about cabin layouts, easy swim access, and what works for your children’s ages.",
    fit: "families",
    link: "View family-friendly yachts",
    image: "/images/crewed-charter-catamaran.webp",
    alt: "A charter catamaran with a swim platform and floating mat",
    crop: "object-center",
  },
  {
    name: "First-time charterers",
    advice: "Start with a crewed yacht, short sailing days, and a clear list of what the rate includes. Ask how boarding and the first day work.",
    fit: "first-time",
    link: "View yachts for first-timers",
    image: "/images/cabin-charter/lagoon-51-hero.webp",
    alt: "A sailing catamaran anchored by a green hillside",
    crop: "object-center",
  },
  {
    name: "Divers",
    advice: "Decide between diving from the yacht and meeting a dive operator. Confirm who leads the dives, what gear is aboard, and any extra fees.",
    fit: "divers",
    link: "View yachts with scuba options",
    image: "/images/bvi-hidden-gems/snorkeling.webp",
    alt: "Two snorkelers beside a boat in clear blue water",
    crop: "object-[center_70%]",
  },
  {
    name: "Groups celebrating together",
    advice: "Count the cabins you need, look for a dining table that seats everyone, and confirm your occasion plans with the crew.",
    fit: "celebrations",
    link: "View yachts for celebrations",
    image: "/images/ipanema-cabin/dining.webp",
    alt: "Guests sharing a meal aboard a charter catamaran",
    crop: "object-center",
  },
] as const;

export function CharterFit() {
  return (
    <section id="charter-fit" aria-labelledby="charter-fit-title" className="bg-[#F8F7F4] py-14 text-[#061625] sm:py-20">
      <div className="container mx-auto px-4">
        <h2 id="charter-fit-title" className="mb-8 text-center font-display text-3xl font-normal italic sm:mb-12 sm:text-5xl">
          Best for your group
        </h2>

        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
          {charterFits.map(({ name, advice, fit, link, image, alt, crop }) => (
            <li key={fit}>
              <Link
                href={`/charter-yachts?fit=${fit}`}
                prefetch={false}
                aria-labelledby={`charter-fit-link-${fit}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#061625]/10 bg-white shadow-sm transition-shadow hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D85F2D]"
              >
                <picture className="relative block aspect-[3/2] shrink-0 overflow-hidden bg-[#061625]/10">
                  <source
                    type="image/avif"
                    sizes={cardSizes}
                    srcSet={[384, 576, 720, 900].map(w => `/images/homepage/charter-fit/${fit}-${w}.avif ${w}w`).join(", ")}
                  />
                  <Image
                    src={image}
                    alt={alt}
                    fill
                    sizes={cardSizes}
                    className={`object-cover ${crop} motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105`}
                  />
                </picture>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="font-display text-2xl font-normal italic">{name}</h3>
                  <p className="mb-5 mt-3 text-sm leading-relaxed text-[#061625]/85 sm:text-base">{advice}</p>
                  <span id={`charter-fit-link-${fit}`} className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-[#061625]/20 px-3.5 py-2 text-sm font-semibold transition-colors group-hover:border-[#EE9739] group-hover:bg-[#F8F7F4]">
                    {link} <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-8 text-center sm:mt-10">
          <ConciergeTrigger className="inline-flex min-h-12 max-w-full items-center justify-center gap-2 rounded-full bg-[#EE9739] px-5 py-3 font-semibold text-[#061625] transition-colors hover:bg-[#EA6F33] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D85F2D] sm:px-7">
            Find My Yacht with AI Concierge <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
          </ConciergeTrigger>
        </div>
      </div>
    </section>
  );
}
