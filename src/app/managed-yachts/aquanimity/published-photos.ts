import { collectGallery } from "@/lib/yacht-detail";

// Original CYA listing photos and captions for the Dufour 48 Aquanimity.
const photoBase = "https://cya.sfo3.cdn.digitaloceanspaces.com/yachts/6a02975bce6b8709506dffee";
const brochurePhotos: Array<[filename: string, title: string, description: string]> = [
  ["brochure2_20260520145003_04e2d368.jpg", "brochure2", "Salon"],
  ["brochure3_20260520145004_d8e90262.jpg", "brochure3", "Cockpit Dining"],
  ["brochure4_20260520145004_33468eeb.jpg", "brochure4", "Flybridge"],
  ["brochure5_20260520145005_c28c5f72.jpg", "brochure5", "Cockpit area"],
  ["brochure6_20260520145005_db2582d7.jpg", "brochure6", "Guest Cabin"],
  ["brochure7_20260520145006_2259e5fc.jpg", "brochure7", "Guest Cabin"],
  ["brochure8_20260520145006_3bc54683.jpg", "brochure8", "Bathroom"],
  ["brochure9_20260520145007_2394a428.jpg", "brochure9", "Bathroom"],
  ["brochure10_20260520145007_a3fbc8dd.jpg", "brochure10", "Snorkeling"],
  ["brochure11_20260520145008_73e187e9.jpg", "brochure11", "Tubing"],
  ["brochure12_20260520145008_4e3532c7.jpg", "brochure12", "Guest Cabin"],
  ["brochure13_20260520145009_d27a89af.jpg", "brochure13", "Fishing"],
  ["brochure14_20260520145009_69cc39fb.jpg", "brochure14", "Floating Mat"],
  ["brochure15_20260520145010_4ae9372a.jpg", "brochure15", "Paddleboarding"],
  ["brochure16_20260520145010_79f0f410.jpg", "brochure16", ""],
  ["brochure17_20260520145011_7c6041eb.jpg", "brochure17", ""],
  ["brochure18_20260520145011_2a481f64.jpg", "brochure18", "Foredeck Seating"],
  ["brochure19_20260520145012_74e520ec.jpg", "brochure19", "Welcome"],
  ["1790623071_6ababd5f1b187_6a02975bce6b8709506dffee_layout.jpg", "", ""],
];

export const aquanimityPublishedPhotos = collectGallery({
  main_image: `${photoBase}/brochure1_20260520145003_fc01b3f8.jpg`,
  Images: brochurePhotos.map(([filename, title, description]) => ({
    image_src: `${photoBase}/${filename}`,
    title,
    description,
    category: title ? "overview" : "layout",
  })),
});
