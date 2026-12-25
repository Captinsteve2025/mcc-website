// This preload is used only by the local Playwright production server.
const upstreamHost = /^cya-fixture-[a-f0-9-]+\.invalid$/;
const futureDates = { start_date: "2099-01-01", end_date: "2099-12-31" };
const yacht = {
  id: "aaaaaaaaaaaaaaaaaaaaaaaa",
  yachtName: "Fixture Catamaran",
  yachtType: "catamaran",
  pax: 10,
  cabins: 4,
  length: 60,
  lenght: 60,
  units: "ft",
  main_image: "https://fixture-images.invalid/yacht.png",
  Images: [
    { image_src: "https://fixture-images.invalid/salon.png", description: "An unrelated salon caption." },
    {
      image_src: "https://fixture-images.invalid/yacht.png",
      description: "The yacht has a shaded flybridge, a spacious cockpit for dining outside, and panoramic views from the main salon.\r\n\r\nThe original brochure also includes notes about a previous charter crew.",
    },
    { image_src: "https://fixture-images.invalid/bow.png", title: "Bow" },
    { image_src: "https://fixture-images.invalid/deck.png", title: "Deck" },
    { image_src: "https://fixture-images.invalid/cabin.png", title: "Cabin" },
  ],
  yachtEngines: "Fixture marine engine with onboard electric generator",
  fuel_consumption: 6,
  fuel_consumption_unit: "1",
  accommodations: {
    accommodations_details: "<p>Enjoy the shaded aft deck and a private ensuite in every guest cabin.</p><p>Relax in the salon after a day on the water.</p>",
    details: "For 9 and 10 pax, guests must be under the age of 10 upon prior approval is gained.",
    stabilizers: "No",
    stabilizers_code: "none",
  },
  seasons: [{
    title: "Fixture season", base_price: 12000, currency: "USD",
    charter_type: "all inclusive", location_areas: ["Caribbean Virgin Islands (BVI)"],
    ...futureDates,
    start_date: "2000-01-01",
    prices: [{ paxes: 2, price: 12000 }, { paxes: 10, price: 15500 }],
    preferred_pickup: "Tortola - Manuel Reef",
    location_details: "BVI Ports and BVI pick up/drop off only",
    has_apa: true,
    apa: 5,
    turnaround_hours: 72,
    additional_rate_details: "<p>Minimum seven nights. Confirm holiday dates before booking.</p>",
  }],
  reviews: [{
    title: "A great week | May 1–8, 2026",
    description: "<p>Wonderful crew &amp; sailing.</p><script>unexpected content</script>",
    updateDate: "2026-09-03T19:40:23.396000",
  }],
  crewDetails: [{ crewName: "Fixture Captain", crewPosition: "Captain - Rotational" }],
  crewGeneral: {
    crewDescription: "<p>Fixture captain biography.</p><p>UnbrokenCrewProfileReferenceForNarrowScreenTesting</p>",
  },
  menuDetails: [{ title: "Breakfast", description: "<p>Fixture sample menu.</p>" }],
};

const catalogueYacht = {
  yachtType: "catamaran",
  pax: 8,
  cabins: 4,
  length: 60,
  units: "ft",
  min_price: 12000,
  currency: "USD",
  charter_type: "all inclusive",
  seasonAreas: ["British Virgin Islands"],
  image: "https://fixture-images.invalid/yacht.png",
};
const featuredCrew = [
  { crewName: "Fixture Captain", crewPosition: "Captain" },
  { crewName: "Fixture Chef", crewPosition: "Chef" },
];
const offerYachtId = (number) => `73${String(number).padStart(22, "0")}`;
const catalogue = [
  { ...catalogueYacht, ...yacht },
  { ...catalogueYacht, id: "c".repeat(24), yachtName: "Wrong Region", seasonAreas: ["Caribbean Virgin Islands (US)"] },
  { ...catalogueYacht, id: "d".repeat(24), yachtName: "Closest Match", charter_type: "generic catalogue terms" },
  { ...catalogueYacht, id: "e".repeat(24), yachtName: "Second Match", length: 62, min_price: 13000 },
  { ...catalogueYacht, id: "f".repeat(24), yachtName: "Third Match", length: 63, min_price: 14000 },
  { ...catalogueYacht, id: "1".repeat(24), yachtName: "Fourth Match", length: 64, min_price: 14800 },
  { ...catalogueYacht, id: "2".repeat(24), yachtName: "Broader Match", pax: 10, length: 80, min_price: 15900 },
  { ...catalogueYacht, id: "3".repeat(24), yachtName: "Power Cat", yachtType: "powercat" },
  { ...catalogueYacht, id: "4".repeat(24), yachtName: "Different Currency", currency: "EUR" },
  { ...catalogueYacht, id: "5".repeat(24), yachtName: "Different Terms", charter_type: "plus expenses" },
  { ...catalogueYacht, id: "6".repeat(24), yachtName: "Expired Rate", min_price: 11900 },
  { ...catalogueYacht, id: "6a023831ce6b8709506dfeed", yachtName: "Misclassified Trimaran" },
  { ...catalogueYacht, id: "710000000000000000000001", yachtName: "Fixture Motor Yacht", yachtType: "motor", length: 145 },
  { ...catalogueYacht, id: "710000000000000000000002", yachtName: "Fixture Sailing Yacht", yachtType: "sail", length: 39, units: "m" },
  { ...catalogueYacht, id: "710000000000000000000003", yachtName: "Fixture Superyacht", yachtType: "motor", length: 115 },
  { ...catalogueYacht, id: "710000000000000000000004", yachtName: "Fixture Exactly 100 Feet", length: 100 },
  { ...catalogueYacht, id: "710000000000000000000005", yachtName: "Fixture Exactly 30.48 Metres", length: 30.48, units: "m" },
  { ...catalogueYacht, id: "710000000000000000000006", yachtName: "Fixture Unknown Units", length: 160, units: "" },
  { ...catalogueYacht, id: "710000000000000000000007", yachtName: "Fixture Mediterranean Yacht", length: 182, seasonAreas: ["Western Mediterranean"] },
  { ...catalogueYacht, id: "720000000000000000000001", yachtName: "Fixture Crewed Power Cat", yachtType: "powercat", length: 86, crewDetails: featuredCrew, ChildrenAllowed: "Yes", prices: [{ paxes: 4, price: 21000 }] },
  { ...catalogueYacht, id: "720000000000000000000002", yachtName: "Fixture Crewed Sailing Cat", yachtType: "sailing catamaran", length: 26, units: "m", crewDetails: featuredCrew, scubaDiving: { scuba_on_board: "Onboard Included" }, prices: [{ paxes: 4, price: 19000 }] },
  { ...catalogueYacht, id: "720000000000000000000003", yachtName: "Fixture Crewed Catamaran", length: 82, crewDetails: featuredCrew, ChildrenAllowed: "No", scubaDiving: { scuba_on_board: "Rendezvous Included" } },
  { ...catalogueYacht, id: "720000000000000000000004", yachtName: "Fixture Captain Only", length: 98, crewDetails: featuredCrew.slice(0, 1) },
  { ...catalogueYacht, id: "720000000000000000000005", yachtName: "Fixture Crewed Catamaran Five", length: 81, seasonAreas: ["Antigua"], crewDetails: featuredCrew },
  { ...catalogueYacht, id: "720000000000000000000006", yachtName: "Fixture Crewed Catamaran Six", length: 79, seasonAreas: ["Antigua"], crewDetails: featuredCrew },
  { ...catalogueYacht, id: "720000000000000000000007", yachtName: "Fixture Crewed Catamaran Seven", length: 78, seasonAreas: ["Antigua"], crewDetails: featuredCrew },
  { ...catalogueYacht, id: "720000000000000000000008", yachtName: "Fixture Crewed Catamaran Eight", length: 77, seasonAreas: ["Antigua"], crewDetails: featuredCrew },
  { ...catalogueYacht, id: "720000000000000000000009", yachtName: "Fixture Value Catamaran", length: 45, pax: 6, crewDetails: featuredCrew, prices: [{ paxes: 4, price: 15000 }] },
  ...[
    ["Alpha"], ["Bravo"], ["Charlie"], ["Delta"], ["Broker"], ["Expired"], ["Upcoming"],
    ["Bahamas", ["Bahamas"]], ["Open End", ["Caribbean Leewards"]],
    ["Mixed Area", ["Caribbean Windwards", "Western Mediterranean"]], ["Belize", ["Belize"]],
    ["Windwards", ["Caribbean Windwards"]], ["Mediterranean", ["Western Mediterranean"]],
    ["Final Caribbean"], ["Invalid End"], ["Admin Test"],
  ].map(([name, regions], index) => ({
    ...catalogueYacht,
    id: offerYachtId(index + 1),
    yachtName: `Fixture Offer ${name}`,
    length: 42,
    min_price: null,
    seasonAreas: regions ?? ["Caribbean Virgin Islands (US)"],
    crewDetails: featuredCrew,
  })),
];

const yachtSpecials = [
  offerYachtId(5), offerYachtId(6), offerYachtId(7), "720000000000000000000004",
  "720000000000000000000001", "720000000000000000000001", "720000000000000000000002", "720000000000000000000003",
  offerYachtId(1), offerYachtId(2), offerYachtId(3), offerYachtId(4), "720000000000000000000005",
  offerYachtId(8), offerYachtId(9), offerYachtId(10), offerYachtId(11), offerYachtId(12),
  offerYachtId(13), offerYachtId(14), offerYachtId(15), offerYachtId(16),
].map((yachtId, index) => ({
  yachtId,
  specialId: `fixture-special-${index}`,
  specialTitle: yachtId === offerYachtId(16) ? "This is a test from Admin" : "Fixture charter special",
  specialDetails: index === 0 ? "Broker commission only" : "Fixture offer details",
  start_date: {
    [offerYachtId(7)]: "2098-01-01",
    [offerYachtId(8)]: new Date(Date.now() + 300 * 86_400_000).toISOString().slice(0, 10),
  }[yachtId] ?? `2000-01-${String(31 - index).padStart(2, "0")}`,
  end_date: {
    [offerYachtId(6)]: "2001-01-01",
    [offerYachtId(9)]: "",
    [offerYachtId(15)]: "Not a date",
  }[yachtId] ?? "2099-01-01",
}));

// Synthetic charter data for the managed fleet browser suites. IDs match the register
// so the tests exercise the same lookup path used against live CYA.
const managedFleetListings = [
  ["6a02975bce6b8709506dffee", "AQUANIMITY", "Dufour"],
  ["6ad1205f98bf0985e90c6763", "ATLAS", "Aquila"],
  ["6a873c1014a03f6e63589afd", "ATHENA", "Lagoon"],
  ["6af35196bf0715879cfe009e", "ESCAPADE", "Lagoon"],
  ["6a082e23ce6b8709506e0234", "AD ASTRA", "Bali Catamarans"],
  ["69f83bfe8ae166becdd09e45", "ATLAS", "Bali Catamarans"],
  ["6a885b2c7c04d5d8b0e5fe8c", "SAINT SOPHIE", "Fountaine Pajot"],
  ["69f83c328ae166becdd09e57", "AQUATIC ODYSSEY", "Bali Catamarans"],
  ["6a947ca05e5fe48061ee4ea5", "SEA MONKEYS", "Fountaine Pajot"],
  ["6adbaed870f70e55ebea68cc", "LYRA", "Bali Catamarans"],
  ["6adbb8a5d6082c218ce06a71", "MAIA", "Bali Catamarans"],
  ["6adbba11d6082c218ce06a77", "CYRUS", "Bali Catamarans"],
  ["6adbb8d57ba3c3e2b41959c5", "BIA", "Bali Catamarans"],
  ["6afc825285fdcc1d477acaa9", "FOXY LADY", "Lagoon"],
  ["6ab6870ed2f6223ab118f2ff", "SONGBIRD", "Royal Cape"],
];

const virginIslands = [{ id: 15, label: "Caribbean Virgin Islands (US/BVI)" }];
const homepageSeason = {
  title: "Fixture season",
  start_date: "2000-01-01",
  end_date: "2099-12-31",
  charter_type: "Inclusive",
  currency: "USD",
  location_areas: virginIslands,
};

function managedFleetDetail(id, yacht) {
  const listing = managedFleetListings.find(([yachtId]) => yachtId === id);
  if (!listing) return null;

  const [, yachtName, builder_name] = listing;
  return {
    ...yacht,
    _id: id,
    id,
    yachtName,
    builder_name,
    viewyacht_show: true,
    main_image: `https://fixture-images.invalid/${id}.png`,
    crewDetails: [
      { crewName: "Fixture Captain", crewPosition: "Captain" },
      { crewName: "Fixture Chef", crewPosition: "Chef" },
    ],
    seasons: [
      { ...homepageSeason, start_date: "1990-01-01", end_date: "1999-12-31", base_price: 1000 },
      { ...homepageSeason, start_date: "1990-01-01", location_areas: [{ id: 6, label: "Bahamas" }], base_price: 2000 },
      { ...homepageSeason, base_price: 24000 },
    ],
  };
}

const originalFetch = globalThis.fetch;
// Two previously withdrawn details still advertised by a flag-less search.
const withdrawnId = "69f33f1cb5a1600bf78586da";
const republishedId = "69f383b73c03330912dce85b";
globalThis.fetch = (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input, "http://localhost");
  if (!upstreamHost.test(url.hostname)) return originalFetch(input, init);

  if (url.pathname === "/specials") {
    return Promise.resolve(Response.json({ specials: yachtSpecials }));
  }

  if (url.pathname === "/yachts_search") {
    // Exercise pagination without spending most of the shared rate limit
    // walking two-record pages for each full-catalogue request.
    const { page, limit, filters, searchTerm } = JSON.parse(init?.body ?? "{}");
    if (limit === 20 && filters?.location_areas?.length === 1 && String(filters.location_areas[0]) === "12") {
      const leewardYacht = {
        ...catalogueYacht,
        id: "740000000000000000000001",
        yachtName: "Fixture Leeward One",
        seasonAreas: ["Caribbean Leewards"],
      };
      const yachts = [
        catalogue[0],
        leewardYacht,
        { ...leewardYacht, id: "740000000000000000000002", yachtName: "Hidden Leeward Yacht", viewyacht_show: false },
        leewardYacht,
        { ...leewardYacht, id: "740000000000000000000003", yachtName: "Leeward Yacht Without a Photo", image: null },
        { ...leewardYacht, id: "740000000000000000000004", yachtName: "Fixture Leeward Two", seasonAreas: [{ label: "Caribbean Leewards" }] },
        { ...leewardYacht, id: "740000000000000000000005", yachtName: "Fixture Leeward Three" },
        { ...leewardYacht, id: "740000000000000000000006", yachtName: "Fixture Leeward Four" },
      ];
      return Promise.resolve(Response.json({ yachts, totalYachts: yachts.length }));
    }
    if (filters?.location_areas?.length && filters?.yachtTypes?.includes("catamaran") && limit === 20) {
      // Include records the featured row should reject even if upstream returns them.
      const yachts = [
        catalogue[0],
        catalogue[1],
        catalogue.find(({ yachtName }) => yachtName === "Misclassified Trimaran"),
        catalogue.find(({ yachtName }) => yachtName === "Fixture Motor Yacht"),
        catalogue.find(({ yachtName }) => yachtName === "Power Cat"),
        { ...catalogue[3], yachtType: "sailing catamaran" },
        catalogue[4],
        catalogue[5],
      ];
      return Promise.resolve(Response.json({ yachts, totalYachts: yachts.length }));
    }
    let records = catalogue;
    if (limit === 200 && !Object.keys(filters ?? {}).length && !searchTerm) {
      const hidden = { ...catalogue[0], id: "bbbbbbbbbbbbbbbbbbbbbbbb", viewyacht_show: false };
      records = [
        ...catalogue, catalogue[0], hidden, { id: hidden.id, yachtName: "Unflagged duplicate" },
        { id: "invalid", yachtName: "Invalid listing" },
        { id: withdrawnId, yachtName: "Still withdrawn" },
        { id: republishedId, yachtName: "Republished" },
      ];
    }
    const pageSize = limit === 200 ? 12 : 2;
    const offset = (page - 1) * pageSize;
    return Promise.resolve(Response.json({ yachts: records.slice(offset, offset + pageSize), totalYachts: records.length }));
  }
  if (url.pathname === `/yachts_get/${yacht.id}`) {
    return Promise.resolve(Response.json(yacht));
  }
  if (url.pathname === "/yachts_get/69f34bbdb5a1600bf7858714") {
    const id = "69f34bbdb5a1600bf7858714";
    return Promise.resolve(Response.json({ ...yacht, id, _id: id, yachtName: "Adeona" }));
  }
  if (url.pathname === "/yachts_get/999999999999999999999999") {
    return Promise.resolve(Response.json({ message: "Fixture upstream outage" }, { status: 503 }));
  }
  if (url.pathname.startsWith("/yachts_get/")) {
    const id = url.pathname.split("/").at(-1);
    if (id === withdrawnId || id === republishedId) {
      return Promise.resolve(Response.json({ ...yacht, id, viewyacht_show: id === republishedId }));
    }
    const fleetDetail = managedFleetDetail(id, yacht);
    if (fleetDetail) return Promise.resolve(Response.json(fleetDetail));
    const listing = catalogue.find((record) => url.pathname.endsWith(`/${record.id}`));
    if (listing) {
      const dates = listing.yachtName === "Expired Rate" ? { start_date: "2000-01-01", end_date: "2000-12-31" } : futureDates;
      return Promise.resolve(Response.json({
        ...listing,
        seasons: [{
          ...dates,
          base_price: listing.min_price,
          currency: listing.currency,
          charter_type: listing.yachtName === "Closest Match" ? "allinclusive" : listing.charter_type,
          prices: listing.prices,
          location_areas: listing.seasonAreas,
        }],
      }));
    }
  }
  if (url.pathname === "/bookings" && url.searchParams.get("yacht_id") === yacht.id) {
    const today = new Date().toISOString().slice(0, 10);
    return Promise.resolve(Response.json([{
      _id: "fixture-booking",
      category: "Booked",
      event_start_date: today,
      event_end_date: today,
    }]));
  }
  if (url.pathname === "/bookings") {
    const id = url.searchParams.get("yacht_id");
    // Keep a real calendar outage distinct from a confirmed empty response.
    if (id === "e".repeat(24)) {
      return Promise.resolve(Response.json({ message: "Fixture calendar unavailable" }, { status: 503 }));
    }
    if (id === "69f34bbdb5a1600bf7858714" || id === republishedId || catalogue.some(row => row.id === id) ||
      managedFleetListings.some(([yachtId]) => yachtId === id)) {
      return Promise.resolve(Response.json({ bookings: [] }));
    }
  }
  return Promise.resolve(Response.json({ message: "Fixture record not found" }, { status: 404 }));
};
