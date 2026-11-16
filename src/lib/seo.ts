import { contact } from "./masjid-data";

export const SITE_URL = "https://alhilal.masjids.durban";

/** Square Hilal emblem. Large enough for WhatsApp and other link previews (they ignore icons under 300px and then snapshot the page). */
const SHARE_IMAGE = new URL("/pwa-512.png", SITE_URL).href;

export const masjidSchema = {
  "@context": "https://schema.org",
  "@type": "Mosque",
  "@id": `${SITE_URL}/#masjid`,
  name: "Masjid Al Hilal",
  alternateName: "Musjid Al Hilal",
  url: SITE_URL,
  telephone: contact.phoneDisplay,
  email: contact.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: contact.address.split(",")[0],
    addressLocality: "Overport, Durban",
    addressRegion: "KwaZulu-Natal",
    addressCountry: "ZA",
  },
  sameAs: [contact.youtube],
};

export function pageSEO(path: string, title: string, description: string) {
  const url = new URL(path, SITE_URL).href;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Masjid Al Hilal" },
      { property: "og:locale", content: "en_ZA" },
      { property: "og:url", content: url },
      { property: "og:image", content: SHARE_IMAGE },
      { property: "og:image:secure_url", content: SHARE_IMAGE },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "512" },
      { property: "og:image:height", content: "512" },
      { property: "og:image:alt", content: "Masjid Al Hilal icon" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: SHARE_IMAGE },
      { name: "twitter:image:alt", content: "Masjid Al Hilal icon" },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}