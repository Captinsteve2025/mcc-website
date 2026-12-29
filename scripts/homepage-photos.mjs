// Run from the repo root to regenerate the checked-in homepage variants.
// These are MCC's local WebPs. Live CYA photos must stay on the provider's CDN.
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const directory = "public/images/homepage";
const cards = [
  ["families", "crewed-charter-catamaran.webp"],
  ["first-time", "cabin-charter/lagoon-51-hero.webp"],
  ["divers", "bvi-hidden-gems/snorkeling.webp", 0.7],
  ["celebrations", "ipanema-cabin/dining.webp"],
];

await mkdir(`${directory}/charter-fit`, { recursive: true });
for (const [name, source, position = 0.5] of cards) {
  const photo = sharp(`public/images/${source}`);
  const { width, height } = await photo.metadata();
  // Match the 3:2 object-cover frame and the original vertical object-position.
  const w = Math.min(width, Math.round(height * 1.5));
  const h = Math.round(w / 1.5);
  photo.extract({ left: Math.round((width - w) / 2), top: Math.round((height - h) * position), width: w, height: h });
  for (const size of [384, 576, 720, 900]) {
    // Give the smallest, often 1x, version extra detail.
    await photo.clone().resize(size).avif({ quality: size === 384 ? 38 : 32, effort: 5 })
      .toFile(`${directory}/charter-fit/${name}-${size}.avif`);
  }
}

// Keep the full mobile video frame for landscape and portrait screens.
const poster = `${directory}/caribbean-charter-mobile-poster`;
await sharp(`${poster}.webp`).avif({ quality: 42, effort: 6 }).toFile(`${poster}.avif`);
