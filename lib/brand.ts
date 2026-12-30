/** The site name, used in page titles and the share message. The logo itself is drawn in app/logo.tsx. */
export const BRAND = "StillMyJob";
/** The question people search for. Shown as the headline and in the page title. */
export const TAGLINE = "Will AI take my job?";
/** The live address, such as https://stillmyjob.com. Link previews on WhatsApp need it. */
export const SITE_URL = process.env.SITE_URL || "";
/** Shown on the privacy page. Set NEXT_PUBLIC_CONTACT_EMAIL in .env.local. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
/** Bot check. Off until both Turnstile keys are set. */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
