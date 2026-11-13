import { contact } from "./masjid-data";

export const SITE_URL = "https://alhilal.masjids.durban";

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
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}