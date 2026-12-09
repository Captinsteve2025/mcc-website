const snapshotExpiresAt = Date.parse("2026-12-10T02:57:38Z");

// Yacht cards previously verified on MCC's public Crewed page and still eligible
// in the December 8, 2026 CYA export. This bridge carries no rates or broker terms.
const imageBase = "https://cya.sfo3.cdn.digitaloceanspaces.com/yachts";
const cards = [
  ["6a84b31b8fbaf87dfd2d991a", "SEA SEÑORITA", "British & US Virgin Islands", "1793369728_6ae4a68080ef0_6a84b31b8fbaf87dfd2d991a_main_image.jpg"],
  ["6a5a8e1fccd2610beb3a1c7c", "SPANDA", "British & US Virgin Islands", "1784321949_6a5a979d3ae0d_6a5a8e1fccd2610beb3a1c7c_main_image.jpg"],
  ["69f3924c3c03330912dce926", "HALCYON", "British & US Virgin Islands", "brochure1_20260701161502_ac55b00c.jpg"],
  ["69f33df3b5a1600bf78586a3", "JAN'S FELINE", "British Virgin Islands", "brochure1_20260707215003_3013dd22.jpg"],
  ["6a01d18dce6b8709506dfd69", "A3", "British & US Virgin Islands", "brochure1_20260625182002_08bc4574.jpg"],
  ["6a02375fce6b8709506dfee6", "AURA", "British Virgin Islands", "brochure1_20260511220516_82351681.jpg"],
].map(([id, name, area, file]) => ({ id, name, area, image: `${imageBase}/${id}/${file}`, snapshot: true as const }));

export function recentSpecialOfferCards(limit?: number) {
  if (Date.now() >= snapshotExpiresAt) return [];
  return limit === undefined ? cards : cards.slice(0, limit);
}
