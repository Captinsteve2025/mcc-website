import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { destinationGuides } from "@/app/destinations/destination-guides";

export function Destinations() {
  return (
    <section id="destinations" className="bg-background py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <h2 className="mb-4 font-display text-3xl font-normal italic text-foreground md:text-4xl">Top Charter Destinations</h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">From the sheltered bays of the Virgin Islands to the shallow banks of the Bahamas.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {destinationGuides.map(({ id, href, image, name, description }) => (
            <Link
              key={id}
              href={href}
              className={`group relative flex min-h-64 items-end overflow-hidden rounded-xl bg-[#061625] text-white luxury-shadow transition-shadow hover:luxury-shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739] ${id === "bvi" ? "md:col-span-2 lg:row-span-2" : ""}`}
            >
              {image && (
                <>
                  <Image src={image} alt="" fill sizes={id === "bvi" ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"} className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#061625] via-[#061625]/55 to-transparent" />
                </>
              )}
              <div className="relative p-6 md:p-8">
                <h3 className={`font-display font-normal italic ${id === "bvi" ? "text-3xl md:text-4xl" : "text-2xl"}`}>{name}</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-white/90">{description}</p>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link href="/destinations" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#EE9739] px-6 font-semibold text-[#061625] hover:bg-[#EA6F33] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EE9739]">
            View all charter destinations <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
