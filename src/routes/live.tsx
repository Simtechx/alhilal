import { createFileRoute } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { SiteShell, PageHeader } from "@/components/site-shell";
import { links } from "@/lib/masjid-data";
export const Route = createFileRoute("/live")({
  head: () => ({ meta: [ { title: "Live Audio — Masjid Al Hilal" }, { name: "description", content: "Listen live to Salaah, Bayaans and programmes from Masjid Al Hilal." }, { property: "og:title", content: "Live Audio — Masjid Al Hilal" }, { property: "og:description", content: "Listen live to Salaah, Bayaans and programmes from Masjid Al Hilal." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" } ] }),
  component: () => (
    <SiteShell>
      <PageHeader eyebrow="Live Audio" title="Listen from" accent="wherever you are.">Salaah, Bayaans and programmes broadcast live from Masjid Al Hilal.</PageHeader>
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col gap-6 rounded-[2rem] bg-primary p-8 text-primary-foreground sm:flex-row sm:items-center md:p-12">
          <a href={links.live} target="_blank" rel="noreferrer" className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-champagne text-primary transition hover:scale-105" aria-label="Open live player"><Play size={28} className="ml-1" /></a>
          <div><p className="font-serif text-3xl">Masjid Al Hilal Live</p><p className="mt-1 opacity-70">The live stream opens in the official player on ihilal.co.za. Broadcast schedule not available.</p></div>
        </div>
      </div>
    </SiteShell>
  ),
});
