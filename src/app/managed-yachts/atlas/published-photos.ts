import type { GalleryImage } from "@/lib/yacht-detail";

// CYA listing photo URLs for the Aquila 54 ATLAS. Used if the feed is unavailable.
const photoBase = "https://cya.sfo3.cdn.digitaloceanspaces.com/yachts/6ad1205f98bf0985e90c6763";

const sourcePhotos: Array<[filename: string, category: string | null]> = [
  ["1792756778_6adb4c2a08d12_6ad1205f98bf0985e90c6763_main_image.jpg", null],
  ["1792595719_6ad8d707494e6_6ad1205f98bf0985e90c6763_deck.jpg", "inside"],
  ["1792595728_6ad8d710e3757_6ad1205f98bf0985e90c6763_deck.jpg", "inside"],
  ["1792595766_6ad8d7364c7a7_6ad1205f98bf0985e90c6763_deck.jpg", "inside"],
  ["1792595744_6ad8d7203d479_6ad1205f98bf0985e90c6763_deck.jpg", "inside"],
  ["1792595675_6ad8d6db4a275_6ad1205f98bf0985e90c6763_deck.jpg", "inside"],
  ["1792595684_6ad8d6e4cf205_6ad1205f98bf0985e90c6763_deck.jpg", "inside"],
  ["1792595626_6ad8d6aa962cc_6ad1205f98bf0985e90c6763_deck.jpg", "deck"],
  ["1792595638_6ad8d6b67cca8_6ad1205f98bf0985e90c6763_deck.jpg", "deck"],
  ["1792595649_6ad8d6c11061f_6ad1205f98bf0985e90c6763_deck.jpg", "deck"],
  ["1792595662_6ad8d6ce6f4b6_6ad1205f98bf0985e90c6763_deck.jpg", "deck"],
  ["1792595751_6ad8d727d576b_6ad1205f98bf0985e90c6763_deck.jpg", "deck"],
  ["1792838897_6adc8cf17bfb8_6ad1205f98bf0985e90c6763_deck.jpg", "layout"],
];

export const atlasPublishedPhotos: GalleryImage[] = sourcePhotos.map(([filename, category]) => ({
  src: `${photoBase}/${filename}`,
  title: null,
  description: null,
  category,
}));
