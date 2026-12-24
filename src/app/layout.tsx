import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { MetaAdvertising } from "@/components/MetaAdvertising";
import { metaEnabled } from "@/lib/meta-server";
import { META_CONSENT_ENTRY_ID } from "@/lib/meta-tracking";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { CharterAttribution } from "@/components/CharterAttribution";
import { MCC_ORIGIN } from "@/lib/seo";
import { OrganizationSchema, WebSiteSchema } from "@/components/StructuredData";

const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900", variable: "--font-inter", display: "swap",
});
const playfair = localFont({
  src: [
    { path: "../../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2", weight: "400 900", style: "normal" },
    { path: "../../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-italic.woff2", weight: "400 900", style: "italic" },
  ],
  variable: "--font-display", preload: false, display: "swap", adjustFontFallback: "Times New Roman",
});

const gtmId = "GTM-W8SLH2F";
const gtmBootstrap = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtmId}');`;

export const dynamic = 'force-dynamic';

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#061625",
};

export const metadata: Metadata = {
  metadataBase: new URL(MCC_ORIGIN),
  title: "My Caribbean Charters | Luxury Yacht Charters in the Caribbean",
  description: "Discover the Caribbean's finest yacht charters. Crewed, bareboat, and cabin charters in the British Virgin Islands, US Virgin Islands, St Martin, Grenadines, and Bahamas.",
  keywords: "yacht charter, caribbean sailing, BVI charter, luxury yacht, crewed charter, bareboat",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "My Caribbean Charters",
    title: "My Caribbean Charters | Luxury Yacht Charters in the Caribbean",
    description: "Discover the Caribbean's finest yacht charters. Crewed, bareboat, and cabin charters.",
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const showMetaAdvertising = metaEnabled();

  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <head>
        <script id="mcc-gtm" dangerouslySetInnerHTML={{ __html: gtmBootstrap }} />
      </head>
      <body className="font-sans" suppressHydrationWarning>
        <noscript>
          <iframe src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`} height="0" width="0"
            style={{ display: "none", visibility: "hidden" }} title="Google Tag Manager" />
        </noscript>
        {/* Global Structured Data for SEO */}
        <OrganizationSchema />
        <WebSiteSchema />

        <CharterAttribution />

        {/* Skip link for accessibility */}
        <a
          href="#main-content"
          className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 focus:z-[100] focus:bg-[#EE9739] focus:text-white focus:px-4 focus:py-2"
        >
          Skip to main content
        </a>
        {showMetaAdvertising && <div id={META_CONSENT_ENTRY_ID} />}
        <main id="main-content">
          {children}
        </main>
        {showMetaAdvertising && <Suspense fallback={null}><MetaAdvertising /></Suspense>}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
