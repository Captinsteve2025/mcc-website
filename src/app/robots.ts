import type { MetadataRoute } from "next";
import { absoluteUrl } from "./charter-yacht-blog/content";

export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV === "preview") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
