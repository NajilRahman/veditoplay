import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/player", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/files", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/playlists", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/recent", priority: 0.6, changeFrequency: "weekly" as const },
    { path: "/favorites", priority: 0.6, changeFrequency: "weekly" as const },
    { path: "/settings", priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/about", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/faq", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/privacy", priority: 0.5, changeFrequency: "yearly" as const },
    { path: "/terms", priority: 0.5, changeFrequency: "yearly" as const },
  ];

  const now = new Date();
  return routes.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
