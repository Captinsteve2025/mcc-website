import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ConciergeTrigger } from "@/components/concierge/CharterConcierge";

const charterFits = [
  {
    name: "Families",
    advice: "Look for cabins that suit your sleeping arrangements, an easy swim platform, and a crew comfortable hosting children of your ages.",
    href: "/family-friendly-luxury-how-to-plan-the-perfect-yacht-vacation-with-kids",
    link: "Read the family charter guide",
  },
  {
    name: "First-time charterers",
    advice: "Start with a crewed yacht, short sailing days, and a clear list of what the rate includes. Ask how boarding and the first day work.",
    href: "/booking-process",
    link: "See how booking works",
  },
  {
    name: "Divers",
    advice: "Decide between diving from the yacht and meeting a dive operator. Confirm who leads the dives, what gear is aboard, and any extra fees.",
    href: "/earth-month-voyages-in-virgin-islands",
    link: "Explore BVI dive and snorkel spots",
  },
  {
    name: "Groups celebrating together",
    advice: "Count the cabins you need, look for a dining table that seats everyone, and confirm your occasion plans with the crew.",
    href: "/charters/crewed",
    link: "Explore private crewed charters",
  },
] as const;

export function CharterFit() {
  return (
    <section id="charter-fit" aria-labelledby="charter-fit-title" className="bg-[#F8F7F4] py-14 text-[#061625] sm:py-20">
      <div className="container mx-auto px-4">
        <h2 id="charter-fit-title" className="mb-8 text-center font-display text-3xl font-normal italic sm:mb-12 sm:text-5xl">
          Best for your group
        </h2>

        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {charterFits.map(({ name, advice, href, link }) => (
            <li key={name} className="flex flex-col rounded-2xl border border-[#061625]/10 bg-white p-5 sm:p-6">
              <h3 className="font-display text-2xl font-normal italic">{name}</h3>
              <p className="mb-4 mt-3 text-sm leading-relaxed text-[#061625]/85 sm:text-base">{advice}</p>
              <Link
                href={href}
                className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 rounded text-sm font-semibold underline decoration-[#EE9739] underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D85F2D]"
              >
                {link} <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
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
