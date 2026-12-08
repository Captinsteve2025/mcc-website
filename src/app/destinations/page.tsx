import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { destinationGuides } from "./destination-guides";
import { regionalGuides } from "./regional-guides";

const title = "Caribbean Yacht Charter Destinations | My Caribbean Charters";
const description = "Compare yacht charter destinations in the British and US Virgin Islands, St Martin, the Grenadines, the Bahamas and Antigua.";
const canonical = "https://www.mycaribbeancharters.com/destinations";
const proposal = "/request-my-yacht-proposal/?origin=%2Fdestinations%2F#enquire";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, type: "website", siteName: "My Caribbean Charters" },
};

export default function DestinationsPage() {
  return (
    <>
      <Header compact />
      <article data-destinations-hub>
        <section className="bg-[#061625] px-5 pb-16 pt-32 text-white md:pb-24 md:pt-40">
          <div className="container mx-auto max-w-6xl">
            <h1 className="max-w-3xl font-display text-4xl font-normal italic md:text-6xl">
              Caribbean Yacht Charter Destinations
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">
              Compare short passages in the Virgin Islands, shallow-water anchorages in the Bahamas, and island-hopping routes across the eastern Caribbean.
            </p>
            <Button asChild className="mt-8 h-auto min-h-11 max-w-full whitespace-normal rounded-full bg-[#EE9739] py-3 text-center text-[#061625] hover:bg-[#EA6F33]">
              <Link href={proposal}>Get help choosing a destination <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>
        </section>

        <section aria-label="Destination guides" className="bg-[#F8F7F4] px-5 py-12 md:py-20">
          <ul className="container mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destinationGuides.map(({ id, name, href, description, image }) => (
              <li key={id}>
                <Link href={href} className="flex h-full flex-col overflow-hidden rounded-xl bg-white text-[#061625] shadow-sm transition-shadow hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]">
                  {image && (
                    <div className="relative aspect-[16/10]">
                      <Image
                        src={image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                        // This card already has a pre-sized JPEG for mobile WebKit.
                        unoptimized={id === "grenadines"}
                      />
                    </div>
                  )}
                  <div className={`flex flex-1 flex-col p-6 ${image ? "" : "justify-center border-t-4 border-[#EE9739]"}`}>
                    <h2 className="font-display text-2xl font-normal italic">{name}</h2>
                    <p className="mb-5 mt-3 leading-relaxed text-[#061625]/80">{description}</p>
                    <span aria-hidden="true" className="mt-auto inline-flex items-center gap-2 font-semibold">
                      Explore destination <ArrowRight className="size-4" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="regional-guides-title" className="px-5 py-12 text-[#061625] md:py-16">
          <div className="container mx-auto max-w-6xl">
            <h2 id="regional-guides-title" className="font-display text-3xl font-normal italic">Multi-island charter guides</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-3">
              {Object.values(regionalGuides).map(({ path, name }) => (
                <li key={path}>
                  <Link href={path} className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">
                    {name} <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </article>
      <Footer />
    </>
  );
}
