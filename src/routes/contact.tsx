import { createFileRoute } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { SiteShell, PageHeader } from "@/components/site-shell";
import { links } from "@/lib/masjid-data";
export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [ { title: "Contact & Directions — Masjid Al Hilal" }, { name: "description", content: "Find Masjid Al Hilal in Overport, Durban." }, { property: "og:title", content: "Contact & Directions — Masjid Al Hilal" }, { property: "og:description", content: "Find Masjid Al Hilal in Overport, Durban." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" } ] }),
  component: () => (
    <SiteShell>
      <PageHeader eyebrow="Visit" title="Contact &" accent="Directions">Masjid Al Hilal, Overport, Durban, South Africa.</PageHeader>
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <a href={links.directions} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground hover:bg-accent"><MapPin size={17} /> Get directions</a>
      </div>
    </SiteShell>
  ),
});
