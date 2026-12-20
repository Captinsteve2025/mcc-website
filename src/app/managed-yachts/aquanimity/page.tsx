import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BreadcrumbSchema, FAQSchema, ServiceSchema } from "@/components/StructuredData";
import { StickyCharterCTA } from "@/components/yacht/StickyCharterCTA";
import { YachtAbout } from "@/components/yacht/YachtAbout";
import { YachtCrew } from "@/components/yacht/YachtCrew";
import { YachtEnquirySection } from "@/components/yacht/YachtEnquirySection";
import { YachtFAQ } from "@/components/yacht/YachtFAQ";
import { YachtFinalCta } from "@/components/yacht/YachtFinalCta";
import { YachtHeroGallery } from "@/components/yacht/YachtHeroGallery";
import { YachtNotes } from "@/components/yacht/YachtNotes";
import { YachtFavourites } from "@/components/concierge/FavouriteControls";
import { YachtPageView } from "@/components/yacht/YachtPageView";
import { YachtPricing } from "@/components/yacht/YachtPricing";
import { YachtWhyMcc } from "@/components/yacht/YachtWhyMcc";
import {
  aquanimity,
  aquanimityAbout,
  aquanimityCrew,
  aquanimityFaqs,
  aquanimityNotes,
  MCC_SITE_URL,
} from "@/lib/managed-yachts";
import { mccFleetRegister } from "@/lib/mcc-fleet-register";
import { loadManagedYachtPhotos, ManagedYachtPhotoContent } from "../photo-content";
import { AquanimityHero } from "./AquanimityHero";
import { AquanimityHeroPhoto } from "./AquanimityHeroPhoto";
import { aquanimityPublishedPhotos } from "./published-photos";

const pageUrl = `${MCC_SITE_URL}/managed-yachts/aquanimity`;
const cyaId = mccFleetRegister.find(({ name, builder }) => name === aquanimity.name.toUpperCase() && builder === aquanimity.builder)?.cyaId;

export default function AquanimityPage() {
  const photos = loadManagedYachtPhotos(cyaId, aquanimityPublishedPhotos);

  return (
    <div className="flex min-h-screen flex-col bg-white pb-20 md:pb-0">
      <Header />
      <YachtPageView eventName="aquanimity_page_view" yachtSlug={aquanimity.slug} />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: MCC_SITE_URL },
          { name: aquanimity.name, url: pageUrl },
        ]}
      />
      <ServiceSchema
        name="Aquanimity Dufour 48 Professionally Crewed Charter"
        description="Professionally crewed charter aboard Aquanimity, a 2021 Dufour 48 for up to eight guests in four cabins, cruising the British Virgin Islands."
        url={pageUrl}
        image={aquanimityPublishedPhotos[0]?.src ?? `${MCC_SITE_URL}${aquanimity.shareImage}`}
      />
      <FAQSchema items={aquanimityFaqs} />

      <div className="flex-1">
        <AquanimityHero yacht={aquanimity} photo={(
          <ManagedYachtPhotoContent photos={photos} published={aquanimityPublishedPhotos}>
            {([photo]) => <AquanimityHeroPhoto key={photo?.src} photo={photo?.src} fallback={aquanimity.heroImage} alt={aquanimity.heroImageAlt} />}
          </ManagedYachtPhotoContent>
        )} />
        {cyaId && (
          <section id="gallery" aria-labelledby="aquanimity-gallery-title" className="bg-white py-16 md:py-24">
            <div className="container mx-auto px-4">
              <div className="mb-5 text-[#061625]"><YachtFavourites id={cyaId} name={aquanimity.name} /></div>
              <h2 id="aquanimity-gallery-title" className="mb-8 text-center font-display text-3xl font-normal italic text-[#061625] md:text-4xl">
                Aquanimity Photo Gallery
              </h2>
              <ManagedYachtPhotoContent photos={photos} published={aquanimityPublishedPhotos}>
                {images => <YachtHeroGallery yachtId={cyaId} yachtName={aquanimity.name} images={images} />}
              </ManagedYachtPhotoContent>
            </div>
          </section>
        )}
        <YachtAbout eyebrow={aquanimityAbout.eyebrow} title={aquanimityAbout.title} paragraphs={aquanimityAbout.paragraphs} />
        <YachtCrew members={aquanimityCrew} />
        <YachtNotes notes={aquanimityNotes} />
        <YachtPricing yacht={aquanimity} />
        <YachtWhyMcc yachtName={aquanimity.name} />
        <YachtEnquirySection yacht={aquanimity} />
        <YachtFAQ yachtName={aquanimity.name} faqs={aquanimityFaqs} />
        <YachtFinalCta yacht={aquanimity} />
      </div>

      <Footer />
      <StickyCharterCTA yacht={aquanimity} />
    </div>
  );
}
