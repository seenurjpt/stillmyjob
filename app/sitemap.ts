import type { MetadataRoute } from "next";
import { GUIDES, REVIEWED } from "@/lib/guides";
import { BASE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/jobs", "/how-it-works", "/privacy", ...GUIDES.map((g) => `/jobs/${g.slug}`)];
  return paths.map((path) => ({ url: `${BASE_URL}${path || "/"}`, lastModified: REVIEWED }));
}
