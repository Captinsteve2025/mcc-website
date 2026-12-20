import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BreadcrumbSchema, FAQSchema, ServiceSchema } from "@/components/StructuredData";
import { StickyCharterCTA } from "@/components/yacht/StickyCharterCTA";
import { YachtDestinations } from "@/components/yacht/YachtDestinations";
import { YachtEnquirySection } from "@/components/yacht/YachtEnquirySection";
import { YachtFAQ } from "@/components/yacht/YachtFAQ";
import { YachtFeatures } from "@/components/yacht/YachtFeatures";
import { YachtFinalCta } from "@/components/yacht/YachtFinalCta";
import { YachtHeroGallery } from "@/components/yacht/YachtHeroGallery";
import { YachtIntro } from "@/components/yacht/YachtIntro";
import { YachtFavourites } from "@/components/concierge/FavouriteControls";
import { YachtPageView } from "@/components/yacht/YachtPageView";
import { YachtPhoto } from "@/components/yacht/YachtPhoto";
import { YachtPricing } from "@/components/yacht/YachtPricing";
import { YachtWhyMcc } from "@/components/yacht/YachtWhyMcc";
import { atlas, atlasFaqs, MCC_SITE_URL } from "@/lib/managed-yachts";
import { mccFleetRegister } from "@/lib/mcc-fleet-register";
import { loadManagedYachtPhotos, ManagedYachtPhotoContent } from "../photo-content";
import { AtlasHero } from "./AtlasHero";
import { atlasPublishedPhotos } from "./published-photos";

const pageUrl = `${MCC_SITE_URL}/managed-yachts/atlas`;
const cyaId = mccFleetRegister.find(({ name, builder }) => name === atlas.name && builder === atlas.builder)?.cyaId;

export default function AtlasPage() {
  const photos = loadManagedYachtPhotos(cyaId, atlasPublishedPhotos);

  return (
    <div className="flex min-h-screen flex-col bg-white pb-20 md:pb-0">
      <Header />
      <YachtPageView eventName="atlas_page_view" yachtSlug={atlas.slug} />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: MCC_SITE_URL },
          { name: atlas.name, url: pageUrl },
        ]}
      />
      <ServiceSchema
        name="ATLAS Aquila 54 Private Crewed Charter"
        description="Private crewed charter aboard ATLAS, a 2024 Aquila 54 luxury power catamaran cruising the US and British Virgin Islands, subject to operating permissions."
        url={pageUrl}
        image={atlasPublishedPhotos[0]?.src ?? `${MCC_SITE_URL}${atlas.shareImage}`}
      />
      <FAQSchema items={atlasFaqs} />

      <div className="flex-1">
        <AtlasHero photo={(
          <ManagedYachtPhotoContent photos={photos} published={atlasPublishedPhotos}>
            {([photo]) => photo ? <YachtPhoto key={photo.src} src={photo.src} alt={atlas.heroImageAlt} priority /> : null}
          </ManagedYachtPhotoContent>
        )} />
        {cyaId && (
          <section id="gallery" aria-labelledby="atlas-gallery-title" className="bg-white py-16 md:py-24">
            <div className="container mx-auto px-4">
              <div className="mb-5 text-[#061625]"><YachtFavourites id={cyaId} name={atlas.name} /></div>
              <h2 id="atlas-gallery-title" className="mb-8 text-center font-display text-3xl font-normal italic text-[#061625] md:text-4xl">
                ATLAS Photo Gallery
              </h2>
              <ManagedYachtPhotoContent photos={photos} published={atlasPublishedPhotos}>
                {images => <YachtHeroGallery yachtId={cyaId} yachtName={atlas.name} images={images} />}
              </ManagedYachtPhotoContent>
            </div>
          </section>
        )}
        <YachtIntro />
        <YachtFeatures />
        <YachtDestinations />
        <YachtPricing yacht={atlas} />
        <YachtWhyMcc yachtName={atlas.name} />
        <YachtEnquirySection yacht={atlas} />
        <YachtFAQ yachtName={atlas.name} faqs={atlasFaqs} />
        <YachtFinalCta yacht={atlas} />
      </div>

      <Footer />
      <StickyCharterCTA yacht={atlas} />
    </div>
  );
}
