import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { CharterAttribution } from "@/components/CharterAttribution";
import { OrganizationSchema, WebSiteSchema, LocalBusinessSchema } from "@/components/StructuredData";

export const dynamic = 'force-dynamic';

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#061625",
};

export const metadata: Metadata = {
  title: "My Caribbean Charters | Luxury Yacht Charters in the Caribbean",
  description: "Discover the Caribbean's finest yacht charters. Crewed, bareboat, and cabin charters in the British Virgin Islands, US Virgin Islands, St Martin, Grenadines, and Bahamas.",
  keywords: "yacht charter, caribbean sailing, BVI charter, luxury yacht, crewed charter, bareboat",
  robots: "index, follow",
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
    icon: "/images/icon.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans" suppressHydrationWarning>
        {/* Global Structured Data for SEO */}
        <OrganizationSchema />
        <WebSiteSchema />
        <LocalBusinessSchema />

        <CharterAttribution />

        {/* Skip link for accessibility */}
        <a
          href="#main-content"
          className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 focus:z-[100] focus:bg-[#EE9739] focus:text-white focus:px-4 focus:py-2"
        >
          Skip to main content
        </a>
        <main id="main-content">
          {children}
        </main>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
