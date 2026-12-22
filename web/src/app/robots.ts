import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://vmakitec.tech";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/api/", "/profile", "/sign-in"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
