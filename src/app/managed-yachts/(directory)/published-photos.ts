import { managedYachtPreviews } from "@/lib/managed-yacht-previews";

// Primary photos from the public CYA records verified against the MCC fleet
// register on December 9, 2026. Serve them from their original CYA URLs.
const photoFiles: Partial<Record<string, string>> = {
  "6a082e23ce6b8709506e0234": "brochure1_20260615183502_7da41f77.jpg", // AD ASTRA
  "69f83c328ae166becdd09e57": "brochure1_20260617131003_abe8beec.jpg", // AQUATIC ODYSSEY
  "6a947ca05e5fe48061ee4ea5": "1788116640_6a947ea0ac65f_6a947ca05e5fe48061ee4ea5_main_image.jpg", // SEA MONKEYS
  "6adbaed870f70e55ebea68cc": "1795018229_6afdcdf5ae977_6adbaed870f70e55ebea68cc_main_image.jpg", // LYRA
  "6adbb8a5d6082c218ce06a71": "1794840386_6afb1742dbb70_6adbb8a5d6082c218ce06a71_main_image.jpg", // MAIA
  "6adbba11d6082c218ce06a77": "1794840901_6afb194536c9a_6adbba11d6082c218ce06a77_main_image.jpg", // CYRUS
  "6adbb8d57ba3c3e2b41959c5": "1794839807_6afb14ff63adb_6adbb8d57ba3c3e2b41959c5_main_image.jpg", // BIA
  "6afc825285fdcc1d477acaa9": "1796240774_6b10758697c30_6afc825285fdcc1d477acaa9_main_image.jpg", // FOXY LADY
};

export function publishedManagedYachtPhoto(cyaId: string) {
  const filename = photoFiles[cyaId];
  return filename
    ? `https://cya.sfo3.cdn.digitaloceanspaces.com/yachts/${cyaId}/${filename}`
    : managedYachtPreviews.find(({ id }) => id === cyaId)?.image;
}
