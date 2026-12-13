// Each yacht was matched against the original WordPress listing and a public CYA record.
// Atlas is the 55 ft Bali. The 54 ft Aquila with the same name has a separate listing.
const products = {
  "atlas-3": "69f83bfe8ae166becdd09e45",
  dante: "69f3949d3c03330912dce947",
  exumas: "6a67a12bbd06ec5cd86bbbcc",
  "just-enough": "6a0238efce6b8709506dfef2",
  "mane-et-nocte": "69f35e1fb5a1600bf785878f",
  "murphys-law": "6a023394ce6b8709506dfedd",
  oya: "69f34f83b5a1600bf785873b",
  "seazen-ii-2": "69f34f81b5a1600bf7858734",
  "sol-madinina": "6989a0d75d1304a729360160",
  "whiskey-sunset": "69f83bff8ae166becdd09e48",
};

const legacyPages = {
  "/wp-content/uploads/2025/10/8962brochure1-1-2.jpg": "/images/charter-blog/61059a5ca83c48be6dc7.webp",
  "/destinations.html": "/destinations",
  "/sail-stay-bvi/bvi-villa": "/sail-stay-bvi#featured-villas",
  "/managed-yachts/ad-astra-5-4": "/charter-yachts/6a082e23ce6b8709506e0234",
  "/managed-yachts/aquatic-odyssey": "/charter-yachts/69f83c328ae166becdd09e57",
  "/managed-yachts/saint-sophie": "/charter-yachts/6a885b2c7c04d5d8b0e5fe8c",
  "/st-martin-anguilla-st-barths": "/st-martin-aguilla-st-barths",
  "/sail-stay-bvi/bvi-yachts": "/managed-yachts",
  "/managed-yachts/athena": "/charter-yachts/6a873c1014a03f6e63589afd",
  "/managed-yachts/sea-monkeys": "/charter-yachts/6a947ca05e5fe48061ee4ea5",
  "/explore-bareboat-charters-in-the-bvi-beyond": "/charters/bareboat",
  "/destinations/antigua": "/antigua",
  "/destinations/bahamas": "/the-bahamas",
  "/destinations/british-virgin-islands": "/the-british-virgin-islands",
  "/destinations/grenadines": "/st-vincent-the-grenadines",
  "/destinations/st-martin": "/st-martin-aguilla-st-barths",
  "/destinations/us-virgin-islands": "/us-virgin-islands",
  "/charter-yacht-blog/page/1": "/charter-yacht-blog",
  "/yacht-charter-special-offers": "/charters/crewed#crewed-special-offers",
};

export const legacyRedirects = [
  ...Object.entries(products).map(([slug, id]) => ({
    source: `/product/${slug}`, destination: `/charter-yachts/${id}`, permanent: true as const,
  })),
  ...Object.entries(legacyPages).map(([source, destination]) => ({
    source, destination, permanent: true as const,
  })),
];
