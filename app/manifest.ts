import type { MetadataRoute } from "next";
import { BRAND, TAGLINE } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND}: ${TAGLINE}`,
    short_name: BRAND,
    start_url: "/",
    display: "browser",
    background_color: "#f8bd43",
    theme_color: "#f8bd43",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
