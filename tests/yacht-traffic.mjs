// Run after npm run build. Only starts a loopback Next server with an isolated fake upstream.
// node tests/yacht-traffic.mjs [replay|sustained|burst|retry|overlap]
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { setTimeout as pause } from "node:timers/promises";

const mode = process.argv[2] ?? "burst";
assert(["replay", "sustained", "burst", "retry", "overlap"].includes(mode));
// 25 Dec 16:11–16:13 UTC. Anonymous yacht indices preserve repeats and
// arrivals in each ten-second window. Three distinct yachts had been withdrawn.
const bins = [
  [0,1], [2,3,4,5,6], [7,8,9,5,10], [11], [12,13,8,14], [15,15,5],
  [16,13], [17,17,12,13,8,18,19], [20,21,22,23], [20,17,21,24,22], [8,1,25,26], [27,28,29],
];
const id = i => "81" + String(i).padStart(22, "0");
const port = { replay: 18381, burst: 18382, retry: 18383, sustained: 18384, overlap: 18385 }[mode];
const origin = "http://127.0.0.1:" + port;
const fixture = fileURLToPath(new URL("./fixtures/yacht-traffic.mjs", import.meta.url));
const app = spawn(process.execPath, ["--import", fixture, "./node_modules/next/dist/bin/next",
  "start", "-H", "127.0.0.1", "-p", String(port)], {
  env: { PATH: process.env.PATH, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1",
    CYA_API_KEY: "fixture", CYA_API_BASE: `https://traffic-${randomUUID()}.invalid`, CYA_ALLOWED_ORIGIN: origin,
    NEXT_PUBLIC_SUPABASE_URL: mode === "overlap" ? "https://crew-fixture.invalid" : "",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: mode === "overlap" ? "fixture" : "", TRAFFIC_MODE: mode },
});
let log = "";
for (const stream of [app.stdout, app.stderr]) stream.on("data", data => { log += data; });

async function read(i) {
  const start = performance.now();
  const res = await fetch(origin + "/charter-yachts/" + id(i), { signal: AbortSignal.timeout(16000) });
  const html = (await res.text()).replaceAll('\\"', '"');
  if (mode === "overlap") assert.match(html, /Fixture Captain/, "Expected the published crew on the page");
  const hidden = [1, 4, 14].includes(i);
  return {
    index: i, hidden, status: res.status, ms: Math.round(performance.now() - start),
    detail: res.status === 200 && /<h1[ >]/.test(html) && html.includes(`Test Catamaran ${i}`),
    calendar: html.includes('"hasLiveData":true,"liveError":null') && html.includes('"status":"booked"'),
    similar: html.includes('id="similar-yachts"'),
  };
}

try {
  for (let n = 0; !log.includes("Ready in"); n++) {
    if (app.exitCode !== null || n >= 150) throw new Error(log.slice(-600));
    await pause(100);
  }
  const start = Date.now();
  const rows = [];
  if (mode === "replay" || mode === "sustained") {
    for (const [n, group] of bins.entries()) {
      await pause(Math.max(0, start + n * 10000 - Date.now()));
      const visits = mode === "sustained" ? Array(10).fill(group).flat() : group;
      rows.push(...await Promise.all(visits.map(read)));
    }
  } else if (mode === "burst") {
    for (let i = 0; i < 10; i++) {
      rows.push(...await Promise.all(Array.from({ length: 24 }, (_, k) => read(40 + (i * 24 + k) % 18))));
    }
  } else if (mode === "overlap") {
    rows.push(await read(42));
    assert.match(log, /\[traffic-overlap\] concurrent/, "Crew and brochure requests must overlap");
  } else {
    rows.push(...await Promise.all(Array.from({ length: 8 }, () => read(42))));
  }
  const calls = Array.from(log.matchAll(/\[traffic-fixture\] (\d+) (\S+) (\S+)/g),
    ([, t, path, yacht]) => ({ t: Number(t), path, yacht }));
  const requested = new Set(rows.map(r => id(r.index)));
  const active = rows.filter(r => !r.hidden);
  const missing = rows.filter(r => r.hidden ? r.status !== 404 : !r.detail || !r.calendar);
  const maxPerMinute = Math.max(...calls.map(({ t }) => calls.filter(x => x.t > t - 60000 && x.t <= t).length));
  const bookings = calls.filter(x => x.path === "/bookings").length;
  const searches = calls.filter(x => x.path === "/yachts_search").length;
  const brochures = calls.filter(x => x.path.startsWith("/yachts_get/") && !requested.has(x.yacht)).length;
  const p95 = rows.map(r => r.ms).sort((a,b) => a-b)[Math.ceil(rows.length * 0.95) - 1];
  console.log(JSON.stringify({
    mode, requests: rows.length, unique: requested.size, durationMs: Date.now() - start, p95,
    status: Object.fromEntries(Object.entries(Object.groupBy(rows, r => r.status)).map(([k,v]) => [k,v.length])),
    active: active.length, correctDetails: active.filter(r => r.detail).length,
    liveCalendars: active.filter(r => r.calendar).length, similar: active.filter(r => r.similar).length,
    calls: calls.length, maxPerMinute, searches, brochures, bookings, failed: missing.length,
  }));
  if (missing.length) console.error(missing.slice(0, 2), log.slice(0, 1650));
  assert.equal(missing.length, 0);
  assert(maxPerMinute > 0 && maxPerMinute <= 40);
  assert.equal(bookings, new Set(active.map(r => r.index)).size + Number(mode === "retry"));
  assert(searches + brochures <= (mode === "replay" || mode === "sustained" ? 12 : 6));
  if (mode === "retry") assert.equal(calls.length - searches - brochures - bookings, 2);
  if (mode === "burst") assert(active.some(r => r.similar), "Expected verified alternatives under load");
} finally {
  app.kill();
}
