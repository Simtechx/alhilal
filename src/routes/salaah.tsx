import { createFileRoute } from "@tanstack/react-router";
import { SiteShell, PageHeader } from "@/components/site-shell";
import { SalaahGrid } from "@/components/salaah";
import { JumuahCard } from "@/components/sections";
export const Route = createFileRoute("/salaah")({
  staticData: { sitemap: true },
  head: () => ({ meta: [ { title: "Salaah Times — Masjid Al Hilal" }, { name: "description", content: "Daily Jamaat times, Azaan and Jumuah arrangements at Masjid Al Hilal, Durban." }, { property: "og:title", content: "Salaah Times — Masjid Al Hilal" }, { property: "og:description", content: "Daily Jamaat times, Azaan and Jumuah arrangements at Masjid Al Hilal, Durban." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" } ] }),
  component: () => (
    <SiteShell>
      <PageHeader eyebrow="Durban local time" title="Salaah" accent="Times">Jamaat times for Masjid Al Hilal. The next Jamaat is highlighted in emerald.</PageHeader>
      <div className="mx-auto max-w-7xl space-y-10 px-5 md:px-8"><SalaahGrid /><div className="max-w-xl"><JumuahCard /></div></div>
    </SiteShell>
  ),
});
