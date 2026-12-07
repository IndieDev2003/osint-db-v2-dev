import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: [
        "/",
        "/tools",
        "/tools/",
        "/blogs",
        "/blogs/",
        "/features",
        "/resources",
        "/about",
        "/tags/",
      ],
      disallow: [
        "/dashboard/",
        "/api/",
        "/login",
        "/register",
        "/reset-password",
        "/verify",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
