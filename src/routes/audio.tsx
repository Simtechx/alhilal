import { createFileRoute } from "@tanstack/react-router";
import { SiteShell, PageHeader } from "@/components/site-shell";
import { RecordingList } from "@/components/sections";

export const Route = createFileRoute("/audio")({
  head: () => ({
    meta: [
      { title: "Audio Library — Masjid Al Hilal" },
      { name: "description", content: "Bayaans, lectures and recordings from Masjid Al Hilal." },
      { property: "og:title", content: "Audio Library — Masjid Al Hilal" },
      { property: "og:description", content: "Bayaans, lectures and recordings from Masjid Al Hilal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteShell>
      <PageHeader eyebrow="Audio Library" title="Lectures &" accent="Bayaans">Recordings from Masjid Al Hilal, by year, plus the full archive.</PageHeader>
      <div className="mx-auto max-w-3xl px-5 md:px-8"><RecordingList /></div>
    </SiteShell>
  ),
});