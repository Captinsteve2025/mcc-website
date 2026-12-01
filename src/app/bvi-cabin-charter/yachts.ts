export const ipanema58 = {
  id: "ipanema-58",
  name: "Ipanema 58",
  image: "/images/cabin-charter/ipanema-58-bay.webp",
  description: "A crewed sailing catamaran with private cabins and shared spaces for dining and unwinding.",
  href: "/ipanema-58-cabin-charter",
} as const;

export const lagoon620 = {
  id: "lagoon-620",
  name: "Lagoon 620",
  image: "/images/cabin-charter/lagoon-620-bay.webp",
  description: "A crewed sailing catamaran with space to relax on deck between island stops.",
  href: "/lagoon-620-cabin-charter",
} as const;

export const cabinYachts = [ipanema58, lagoon620] as const;

export type CabinYacht = (typeof cabinYachts)[number];
