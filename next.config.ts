import type { NextConfig } from "next";
import { legacyRedirects } from "./legacy-redirects";
import { retiredPages } from "./src/lib/legacy-retired-pages";

const aliasPaths = legacyRedirects
  .map(({ source }) => source.slice(1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  .join("|");

const retiredArchivePaths = Object.entries(retiredPages)
  .map(([category, pages]) => `product-category/${category}/page/(?:${pages.join("|")})`)
  .join("|");

const nextConfig: NextConfig = {
  // Emit metadata in the original head for every user agent. Page content can
  // still stream through Suspense after the metadata is ready.
  htmlLimitedBots: /.*/,
  // Match legacy aliases before applying the default slashless URL policy.
  skipTrailingSlashRedirect: true,
  // The opt-in chat frame needs the Advisor URL for HubSpot targeting, but
  // should never render the site layout, tracking tags or enquiry fields.
  async rewrites() {
    return {
      beforeFiles: [{
        source: "/bvi-charter-advisor",
        has: [
          { type: "query" as const, key: "mcc_chat", value: "1" },
          { type: "header" as const, key: "sec-fetch-dest", value: "iframe" },
        ],
        destination: "/api/advisor-chat",
      }],
    };
  },
  async redirects() {
    return [
      ...legacyRedirects.flatMap((rule) => [rule, { ...rule, source: `${rule.source}/` }]),
      {
        source: `/:path((?!(?:${aliasPaths}|${retiredArchivePaths})/$)(?:[^/]+/)*[^/]+)/`,
        destination: "/:path",
        permanent: true,
      },
    ];
  },
  async headers() {
    const privatePageHeaders = ["/login", "/admin/special-offers"].map(source => ({
      source,
      headers: [{
        key: "Content-Security-Policy",
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline'",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com",
          "img-src 'self' https: data:",
          "connect-src 'self'",
          "frame-src 'none'",
          "frame-ancestors 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join("; "),
      }],
    }));
    return [
      // Cache public HTML at the edge. App Router payloads and the homepage's
      // Sail + Stay variants still use their existing request-time behavior.
      ...["/", "/about-andrea-expert-caribbean-yacht-broker"].map(source => ({
        source,
        missing: [
          { type: "header" as const, key: "authorization" },
          { type: "header" as const, key: "rsc" },
          { type: "query" as const, key: "mc_sail_stay" },
        ],
        headers: [{ key: "Vercel-CDN-Cache-Control", value: "public, max-age=60" }],
      })),
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      ...(process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development" ? [
        { source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      ] : []),
      ...privatePageHeaders,
    ];
  },
  // Build stamp consumed by the site-health deployment metadata card. Vercel
  // injects the commit hash itself (VERCEL_GIT_COMMIT_SHA); the timestamp is
  // set here at build time so the health page never shows a stale date.
  env: {
    NEXT_PUBLIC_BUILD_TIMESTAMP: new Date().toISOString(),
  },
  outputFileTracingIncludes: {
    "/api/yacht-social-image/*": [
      "./public/images/brand/mcc-logo-light.png",
      "./public/images/caribbean-water-bg.webp",
      "./public/images/aquanimity/Aquanimity-Dufour-48-Yacht-Charter-BVI.jpg",
    ],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ext.same-assets.com",
      },
      {
        protocol: "https",
        hostname: "same-assets.com",
      },
      {
        protocol: "https",
        hostname: "ugc.same-assets.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "www.mycaribbeancharters.com",
      },
      {
        protocol: "https",
        hostname: "bali-catamarans.hr",
      },
    ],
    // Optimize images for better Core Web Vitals
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
  },
  // Compression for better performance
  compress: true,
  // Power optimizations
  poweredByHeader: false,
};

export default nextConfig;
