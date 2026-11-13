import { createFileRoute } from "@tanstack/react-router";
import { SiteShell, PageHeader } from "@/components/site-shell";
import { LiveMasjidPlayer } from "@/components/live-masjid-player";
import { links } from "@/lib/masjid-data";

export const Route = createFileRoute("/live")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Live Audio — Masjid Al Hilal" },
      { name: "description", content: "Listen live to Salaah, Bayaans and programmes from Masjid Al Hilal." },
      { property: "og:title", content: "Live Audio — Masjid Al Hilal" },
      { property: "og:description", content: "Listen live to Salaah, Bayaans and programmes from Masjid Al Hilal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LivePage,
});

function LivePage() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Live Audio" title="Listen from" accent="wherever you are.">Salaah, Bayaans and programmes broadcast live from Masjid Al Hilal.</PageHeader>
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex h-full flex-col rounded-[2rem] border-[0.5mm] border-champagne bg-primary p-6 text-primary-foreground md:p-10">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne">Mixlr</p>
            <iframe src={links.liveEmbed} title="Masjid Al Hilal on Mixlr" className="h-44 w-full rounded-2xl border-0 bg-white" allow="autoplay" />
            <p className="mt-5 text-sm opacity-75">
              The stream plays here from Mixlr. <a href={links.live} target="_blank" rel="noreferrer" className="underline underline-offset-4">Open Mixlr ↗</a>
            </p>
          </div>
          <div className="flex h-full flex-col rounded-[2rem] border-[0.5mm] border-champagne bg-primary p-6 text-primary-foreground md:p-10">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne">LiveMasjid</p>
            <LiveMasjidPlayer />
            <p className="mt-5 text-sm opacity-75">
              The second stream plays here from LiveMasjid when the masjid is on air. <a href={links.liveMasjid} target="_blank" rel="noreferrer" className="underline underline-offset-4">Open LiveMasjid ↗</a>
            </p>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
