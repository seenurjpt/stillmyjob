import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { BASE_URL, pageMeta } from "@/lib/site";
import Assessment from "./assessment";
import HomeContent from "./home-content";
import JsonLd from "./json-ld";

const title = "Will AI Take My Job? Free Test for Your Real Work";
const description =
  "Will AI take your job? Answer a few questions about your real tasks and get a free, honest report. No login. Works in English, Hindi and Hinglish.";

export const metadata: Metadata = { ...pageMeta(title, description, "/"), title: { absolute: `${title} | ${BRAND}` } };

const facts = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${BASE_URL}/#organization`, name: BRAND, url: `${BASE_URL}/`, logo: `${BASE_URL}/icon-512.png` },
    { "@type": "WebSite", "@id": `${BASE_URL}/#website`, name: BRAND, url: `${BASE_URL}/`, publisher: { "@id": `${BASE_URL}/#organization` } },
    {
      "@type": "WebApplication", name: BRAND, url: `${BASE_URL}/`, description, applicationCategory: "BusinessApplication",
      operatingSystem: "Any", browserRequirements: "Requires JavaScript", isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" }, publisher: { "@id": `${BASE_URL}/#organization` },
    },
  ],
};

export default function Page() {
  return (
    <>
      <JsonLd data={facts} />
      <Assessment><HomeContent /></Assessment>
    </>
  );
}
