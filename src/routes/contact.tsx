import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SiteShell, PageHeader } from "@/components/site-shell";
import { contact, links } from "@/lib/masjid-data";

export const Route = createFileRoute("/contact")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Contact & Directions — Masjid Al Hilal" },
      { name: "description", content: "139 Crescent Street, Overport, Durban. Phone, WhatsApp and email for Masjid Al Hilal." },
      { property: "og:title", content: "Contact & Directions — Masjid Al Hilal" },
      { property: "og:description", content: "139 Crescent Street, Overport, Durban. Phone, WhatsApp and email for Masjid Al Hilal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Visit" title="Contact &" accent="Directions">{contact.address}, South Africa.</PageHeader>
      <div className="mx-auto max-w-7xl space-y-10 px-5 md:px-8">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <a href={links.directions} target="_blank" rel="noreferrer" className="rounded-3xl border border-border bg-card p-7 transition hover:bg-secondary">
            <MapPin className="text-teal" />
            <p className="eyebrow mt-6">Address</p>
            <p className="mt-2 text-balance font-serif text-2xl">{contact.address}</p>
          </a>
          <a href={`mailto:${contact.email}`} className="rounded-3xl border border-border bg-card p-7 transition hover:bg-secondary">
            <Mail className="text-teal" />
            <p className="eyebrow mt-6">Email</p>
            <p className="mt-2 font-serif text-xl break-all sm:text-2xl">{contact.email}</p>
          </a>
          <div className="rounded-3xl border border-border bg-card p-7">
            <Phone className="text-teal" />
            <p className="eyebrow mt-6">Phone & WhatsApp</p>
            <a href={contact.phoneHref} className="mt-2 block font-serif text-2xl hover:text-primary">{contact.phoneDisplay}</a>
            <a href={contact.whatsapp} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
              <MessageCircle size={15} /> WhatsApp
            </a>
          </div>
        </div>
        <p className="text-muted-foreground">Suggestions and messages can be sent by email or WhatsApp.</p>
        <div className="overflow-hidden rounded-[2rem] border border-border">
          <iframe src={links.map} title="Map of Masjid Al Hilal, 139 Crescent Street, Overport" className="h-[420px] w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </div>
    </SiteShell>
  );
}
