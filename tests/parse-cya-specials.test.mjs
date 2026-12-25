import test from "node:test";
import assert from "node:assert/strict";
import { readSpecialsList, parseCyaSpecials } from "../src/lib/parse-cya-specials.ts";

const yachtId = "abcdef0123456789abcdef01";
const offer = { yachtId, specialTitle: "Winter", start_date: "2026-12-01" };
test("distinguish rejected rows from an empty feed", () => {
  const { counts, rows } = parseCyaSpecials([null, {}, { yachtId }, offer]);
  assert.deepEqual(counts, { received: 4, malformed: 1, invalidYacht: 1, missingText: 1 });
  assert.equal(rows.length, 1);
});
test("normalise explicit yacht identifiers and preserve invalid end dates for exclusion", () => {
  const { rows } = parseCyaSpecials([{ yacht_id: { $oid: yachtId }, special_title: "Winter", end_date: 123 }, { ...offer, yachtId: " " + yachtId + " " }]);
  assert.deepEqual(rows.map(x => x.yachtId), [yachtId, yachtId]);
  assert.equal(rows[0].end, null);
});
test("retry empty list once, recover on second read", async () => {
  let calls = 0;
  const result = await readSpecialsList(async () => ++calls === 1 ? [] : [offer]);
  assert.equal(result.rows.length, 1);
  assert.equal(calls, 2);
});
test("bound retries and avoid repeating transport or format failures", async () => {
  let calls = 0;
  await readSpecialsList(async () => { calls++; return []; });
  assert.equal(calls, 2);
  await assert.rejects(readSpecialsList(async () => { calls++; throw new Error("429"); }));
  await assert.rejects(readSpecialsList(async () => { calls++; return {}; }));
  assert.equal(calls, 4);
});
test("keep the yacht and offer identity stable across numeric and string CYA responses", () => {
  const { rows } = parseCyaSpecials([
    { ...offer, specialId: 1234 }, { ...offer, special_id: " 1234 " },
    { ...offer, specialId: 0 }, { ...offer, specialId: "0001" },
    { ...offer, specialId: Number.MAX_SAFE_INTEGER + 1 }, { ...offer, specialId: 1.5 },
    { ...offer, specialId: "x".repeat(201) }, { ...offer, specialId: {} },
  ]);
  assert.deepEqual(rows.map(row => row.id), ["1234", "1234", "0", "0001", null, null, null, null]);
});
