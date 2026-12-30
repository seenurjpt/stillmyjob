import type { Metadata } from "next";
import { BRAND, SITE_URL } from "./brand";

/** The live address for links, the sitemap and search engines. Set SITE_URL before going live. */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const BASE_URL = (SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/+$/, "");

/** Title, description, preferred address and share preview for one page. */
export function pageMeta(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website", siteName: BRAND, title, description, url: path, locale: "en_IN",
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: `${BRAND}: Will AI take my job?` }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
  };
}

/** Breadcrumbs for search results. The first step is always the home page. */
export function crumbs(steps: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"], ...steps].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${BASE_URL}${path}` })),
  };
}
