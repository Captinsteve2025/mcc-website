import { JsonLd } from "./JsonLd";
import { canonicalUrl, MCC_ORGANIZATION_ID } from "@/lib/seo";

export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": MCC_ORGANIZATION_ID,
    name: "My Caribbean Charters",
    alternateName: "MCC",
    url: canonicalUrl("/"),
    logo: {
      "@type": "ImageObject",
      url: canonicalUrl("/images/brand/mcc-logo-primary.png"),
      width: 3000,
      height: 1825,
    },
    image: canonicalUrl("/images/brand/mcc-logo-primary.png"),
    description: "Premier yacht charter services in the Caribbean. Crewed charters, bareboat rentals, and sailing training in the British Virgin Islands, St. Martin, and beyond.",
    foundingDate: "2020",
    areaServed: [
      { "@type": "Place", name: "British Virgin Islands" },
      { "@type": "Place", name: "US Virgin Islands" },
      { "@type": "Place", name: "St. Martin" },
      { "@type": "Place", name: "Bahamas" },
      { "@type": "Place", name: "Antigua" },
      { "@type": "Place", name: "Grenadines" },
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+1-786-520-1558",
        contactType: "sales",
        areaServed: "US",
        availableLanguage: "English",
      },
      {
        "@type": "ContactPoint",
        telephone: "+1-284-342-3268",
        contactType: "customer service",
        areaServed: "Caribbean",
        availableLanguage: "English",
      },
    ],
    sameAs: [
      "https://www.facebook.com/mycaribbeancharters",
      "https://www.instagram.com/mycaribbeancharters/",
      "https://www.youtube.com/channel/UCeJnv0OcnQ8cFG_lv2ew0Lg",
    ],
  };

  return <JsonLd data={schema} />;
}

export function WebSiteSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${canonicalUrl("/")}#website`,
    url: canonicalUrl("/"),
    name: "My Caribbean Charters",
    description: "Luxury yacht charters and sailing training in the Caribbean",
    publisher: {
      "@id": MCC_ORGANIZATION_ID,
    },
  };

  return <JsonLd data={schema} />;
}

interface BreadcrumbItem {
  name: string;
  url: string;
}

export function BreadcrumbSchema({ items }: { items: BreadcrumbItem[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, url }, index) => {
      const target = new URL(url);
      const breadcrumbUrl = target.hostname === "mycaribbeancharters.com" ||
        target.hostname === "www.mycaribbeancharters.com"
        ? canonicalUrl(`/${target.pathname.slice(1)}`)
        : url;
      return {
        "@type": "ListItem",
        position: index + 1,
        name,
        item: breadcrumbUrl,
      };
    }),
  };

  return <JsonLd data={schema} />;
}

interface ServiceSchemaProps {
  name: string;
  description: string;
  url: string;
  image?: string;
}

export function ServiceSchema({ name, description, url, image }: ServiceSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Yacht Charter",
    provider: {
      "@id": MCC_ORGANIZATION_ID,
    },
    name,
    description,
    url,
    image,
    areaServed: {
      "@type": "Place",
      name: "Caribbean",
    },
  };

  return <JsonLd data={schema} />;
}

interface FAQItem {
  question: string;
  answer: string;
}

export function FAQSchema({ items }: { items: FAQItem[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return <JsonLd data={schema} />;
}

interface CourseSchemaProps {
  name: string;
  description: string;
  url: string;
  duration: string;
  price: string;
  location: string;
  image?: string;
}

export function CourseSchema({ name, description, url, duration, price, location, image }: CourseSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name,
    description,
    url,
    provider: {
      "@type": "Organization",
      name: "My Caribbean Charters",
      url: canonicalUrl("/"),
    },
    courseMode: "onsite",
    courseWorkload: duration,
    image,
    offers: {
      "@type": "Offer",
      price,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    locationCreated: {
      "@type": "Place",
      name: location,
    },
  };

  return <JsonLd data={schema} />;
}
