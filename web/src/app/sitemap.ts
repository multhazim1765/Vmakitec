import type { MetadataRoute } from "next";
import { VERIFIED_PROJECTS } from "@/lib/site-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://vmakitec.tech";
  const staticRoutes = ["", "/portfolio", "/services", "/studio", "/contact", "/feedback", "/privacy"];
  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.8,
    })),
    ...VERIFIED_PROJECTS.map((project) => ({
      url: `${baseUrl}/portfolio/${project.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
