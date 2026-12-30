import type { Metadata, Viewport } from "next";
import { Baloo_2, Mukta } from "next/font/google";
import { BRAND, TAGLINE } from "@/lib/brand";
import { BASE_URL } from "@/lib/site";
import "./globals.css";

const display = Baloo_2({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-display" });
const body = Mukta({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: { default: `${BRAND}: ${TAGLINE}`, template: `%s | ${BRAND}` },
  applicationName: BRAND,
  verification: { google: "bo86p4qqe_q0isjJv-mxSTIz_pivQV3biTRmANMozQ4" }, // Google Search Console. Keep it, or the site loses its verification.
};

export const viewport: Viewport = { themeColor: "#f8bd43" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
