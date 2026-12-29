// Preload exclusively for the isolated Next production server in yacht-traffic.mjs.
import { setTimeout as pause } from "node:timers/promises";
const host = new URL(process.env.CYA_API_BASE).hostname;
if (!/^traffic-[a-f0-9-]+\.invalid$/.test(host)) throw new Error("Expected an isolated CYA fixture");

const makeId = index => "81" + String(index).padStart(22, "0");
const catalogue = Array.from({ length: 1941 }, (_, index) => ({
  id: makeId(index), yachtName: `Test Catamaran ${index}`, yachtType: "catamaran",
  length: 58 + index % 10, units: "ft", pax: 8, cabins: 4, currency: "USD",
  min_price: 25000 + (index % 10) * 500, seasonAreas: ["British Virgin Islands"],
  charter_type: "all inclusive", image: "https://fixture-images.invalid/yacht.jpg",
}));
const byId = new Map(catalogue.map(row => [row.id, row]));
const withdrawn = new Set([1, 4, 14].map(makeId));
const failures = new Set();
// In overlap mode hold both reads until the other starts. Check ordering
// directly so CI speed does not determine the result.
const crewStarted = Promise.withResolvers();
const brochureStarted = Promise.withResolvers();
const waitForPeer = peer => Promise.race([peer.promise, pause(2000, false, { ref: false })]);
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (process.env.TRAFFIC_MODE === "overlap" && url.origin === "https://crew-fixture.invalid") {
    if ((init?.method ?? input.method ?? "GET") !== "GET") throw new Error("Only fixture reads are supported");
    if (url.pathname === "/rest/v1/yacht_crew" && url.searchParams.get("published") === "eq.true"
        && url.searchParams.get("cya_yacht_id") === "eq." + makeId(42)) {
      crewStarted.resolve(true);
      if (!await waitForPeer(brochureStarted)) return Response.json([]);
      return Response.json([{ id: "captain", name: "Fixture Captain", role: "Captain" }]);
    }
    return Response.json([]);
  }
  if (url.hostname !== host) {
    if (url.hostname === "127.0.0.1") return originalFetch(input, init);
    throw new Error("External calls disabled for yacht traffic test");
  }
  const id = url.searchParams.get("yacht_id") || url.pathname.split("/").at(-1);
  console.log("[traffic-fixture]", Date.now(), url.pathname, id);
  const signal = init?.signal ?? input.signal;
  await pause(60, undefined, { signal });
  if (url.pathname === "/yachts_search") {
    const { page, limit } = JSON.parse(init.body);
    return Response.json({ yachts: catalogue.slice((page - 1) * limit, page * limit), totalYachts: catalogue.length });
  }
  const row = byId.get(id);
  if (!row) return Response.json({}, { status: 404 });
  if (url.pathname === "/bookings") {
    if (process.env.TRAFFIC_MODE === "retry" && !failures.has("calendar")) {
      failures.add("calendar");
      throw new TypeError("fetch failed", { cause: { code: "UND_ERR_SOCKET" } });
    }
    const date = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    return Response.json([{ _id: id, yacht_id: id, category: "Booked", event_start_date: date, event_end_date: date }]);
  }
  if (url.pathname === "/yachts_get/" + id) {
    if (process.env.TRAFFIC_MODE === "overlap" && id === makeId(42)) {
      brochureStarted.resolve(true);
      if (await waitForPeer(crewStarted)) console.log("[traffic-overlap] concurrent");
    }
    if (process.env.TRAFFIC_MODE === "retry" && !failures.has("detail")) {
      failures.add("detail");
      await pause(12000, undefined, { signal });
    }
    return Response.json({ ...row, viewyacht_show: !withdrawn.has(id), main_image: row.image,
      seasons: [{ start_date: "2020-01-01", end_date: "2099-12-31", location_areas: row.seasonAreas,
        currency: row.currency, base_price: row.min_price, charter_type: row.charter_type }],
    });
  }
  return Response.json({}, { status: 404 });
};
