import { pageSEO } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site-shell";
import { SalaahGrid } from "@/components/salaah";
import { JumuahCard } from "@/components/sections";
export const Route = createFileRoute("/salaah")({
  staticData: { sitemap: true },
  head: () => pageSEO("/salaah", "Salaah & Jamaat Times in Overport \u2014 Masjid Al Hilal", "View daily Salaah, Azaan and Jamaat times, plus Friday Jumuah arrangements at Masjid Al Hilal in Overport, Durban."),
  component: () => (
    <>
      <PageHeader eyebrow="Durban local time" title="Salaah" accent="Times">Jamaat times for Masjid Al Hilal. The next Jamaat is highlighted in emerald.</PageHeader>
      <div className="mx-auto max-w-7xl space-y-10 px-5 md:px-8"><SalaahGrid /><div className="max-w-xl"><JumuahCard /></div></div>
    </>
  ),
});
