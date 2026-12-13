// Isolated browser/intake test inventory. No CYA, Supabase or mail credentials.
const upstream = globalThis.fetch;
const bvi = "Caribbean Virgin Islands (BVI)";
const areas = [{ id: 13, label: bvi }, { id: 15, label: "Caribbean Virgin Islands (US/BVI)" }, { id: 6, label: "Bahamas" }];
const atlasId = "6ad1205f98bf0985e90c6763";
const songbirdId = "6ab6870ed2f6223ab118f2ff";
const standard = { pax: 6, cabins: 3, yachtType: "catamaran", length: 55, lenght: 55, units: "ft", image: "https://fixture-images.invalid/yacht.png", main_image: "https://fixture-images.invalid/yacht.png" };
const make = (id, yachtName, price, area = bvi, more = {}) => ({
  ...standard, _id: id, id, yachtName, seasonAreas: [area], min_price_usd: price,
  seasons: [{
    title: "Fixture season", start_date: "2000-01-01", end_date: "2099-12-31",
    currency: "USD", base_price: price, charter_type: "Inclusive", location_areas: [area],
    prices: [{ paxes: 6, price }, { paxes: 2, price: price - 1000 }],
    ...(id === atlasId ? { has_apa: true, apa: 5, terms: "Crew gratuity is excluded." } : {}),
  }],
  ...more,
});
const fleet = [
  make(atlasId, "ATLAS", 25000, bvi, { builder_name: "Aquila", scubaDiving: { scuba_on_board: "Rendezvous Included" } }),
  make(songbirdId, "SONGBIRD", 42000, bvi, { scubaDiving: { scuba_on_board: "Rendezvous Included" } }),
  make("300000000000000000000001", "Low Rate", 24000),
  make("300000000000000000000002", "Middle Rate", 34000),
  make("300000000000000000000003", "Onboard Diver", 35000, bvi, { scubaDiving: { scuba_on_board: "Onboard Included" } }),
  make("300000000000000000000004", "Bahamas One", 32000, "Bahamas"),
];

globalThis.fetch = (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input, "http://localhost");
  if (!/^cya-fixture-[a-f0-9-]+\.invalid$/.test(url.hostname)) return upstream(input, init);
  if (url.pathname === "/operating_areas") return Promise.resolve(Response.json(areas));
  if (url.pathname === "/yachts_search") {
    const { page = 1, limit = 100, filters } = JSON.parse(init?.body ?? "{}");
    const ids = filters?.location_areas?.map(String) ?? [];
    const labels = areas.filter(area => ids.includes(String(area.id))).map(area => area.label);
    const results = ids.length ? fleet.filter(yacht => yacht.seasonAreas.some(area => labels.includes(area))) : fleet;
    return Promise.resolve(Response.json({ yachts: results.slice((page - 1) * limit, page * limit), totalYachts: results.length }));
  }
  if (url.pathname.startsWith("/yachts_get/")) {
    const detail = fleet.find(yacht => url.pathname.endsWith("/" + yacht.id));
    if (detail) return Promise.resolve(Response.json(detail));
  }
  if (url.pathname === "/bookings" && fleet.some(yacht => yacht.id === url.searchParams.get("yacht_id"))) {
    const bookings = url.searchParams.get("yacht_id") === atlasId
      ? [{ _id: "fixture-booking", category: "Booked", event_start_date: "2098-04-01", event_end_date: "2098-04-08" }]
      : [];
    return Promise.resolve(Response.json({ bookings }));
  }
  return upstream(input, init);
};
