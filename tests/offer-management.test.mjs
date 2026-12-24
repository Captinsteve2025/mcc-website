// node --experimental-strip-types --test tests/offer-management.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { homepageOffers, offerTitleKey, offerState } from "../src/lib/special-offers.ts";

const today = "2026-12-23";
const active = { status: "approved", booking_deadline: today, travel_end: null };
test("the last day is inclusive and either date can expire an offer", () => {
  assert.equal(offerState(active, today), "Active");
  assert.equal(offerState(active, "2026-12-24"), "Expired");
  assert.equal(offerState({ ...active, travel_end: "2026-12-22" }, today), "Expired");
  assert.equal(offerState({ ...active, status: "withdrawn" }, today), "Archived");
  assert.equal(offerState({ ...active, status: "draft" }, today), "Draft");
});
test("prioritise manual choices, skip yacht-only offers and duplicate yachts", () => {
  const card = (yacht_id, on_homepage = false, on_crewed_page = true) => ({ yacht_id, on_homepage, on_crewed_page });
  const choices = [card("private", false, false), card("a"), card("b"), card("c"), card("a", true, false), card("d")];
  assert.deepEqual(homepageOffers(choices), [choices[4], choices[2], choices[3]]);
  assert.deepEqual(homepageOffers(choices.slice(0, 2)), [choices[1]]);
  assert.deepEqual(homepageOffers([]), []);
});
test("flag matching titles despite case and punctuation", () => {
  assert.equal(offerTitleKey("Winter  2026–2027!"), offerTitleKey("WINTER 2026-2027"));
});
