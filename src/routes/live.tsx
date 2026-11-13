import { pageSEO } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site-shell";
import { LiveMasjidPlayer } from "@/components/live-masjid-player";
import { MixlrEmbed } from "@/components/mixlr-player";
import { links } from "@/lib/masjid-data";

export const Route = createFileRoute("/live")({
  staticData: { sitemap: true },
  head: () => pageSEO("/live", "Listen Live \u2014 Masjid Al Hilal, Overport, Durban", "Listen to live Salaah, bayaans and programmes from Masjid Al Hilal in Overport, Durban, on Mixlr and LiveMasjid."),
  component: LivePage,
});

function LivePage() {
  return (
    <>
      <PageHeader eyebrow="Live Audio" title="Listen from" accent="wherever you are.">Salaah, Bayaans and programmes broadcast live from Masjid Al Hilal.</PageHeader>
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="grid min-w-0 gap-5 sm:gap-6 lg:grid-cols-2">
          <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-[2rem] border-[0.5mm] border-champagne bg-primary p-4 text-primary-foreground sm:p-6 md:p-10">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-champagne">Mixlr</p>
            <MixlrEmbed />
            <p className="mt-5 text-sm leading-relaxed opacity-75">
              The stream plays here from Mixlr. <a href={links.live} target="_blank" rel="noreferrer" className="underline underline-offset-4">Open Mixlr ↗</a>
            </p>
          </div>
          <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-[2rem] border-[0.5mm] border-champagne bg-primary p-4 text-primary-foreground sm:p-6 md:p-10">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-champagne">LiveMasjid</p>
            <LiveMasjidPlayer />
            <p className="mt-5 text-sm leading-relaxed opacity-75">
              The second stream plays here from LiveMasjid when the masjid is on air. <a href={links.liveMasjid} target="_blank" rel="noreferrer" className="underline underline-offset-4">Open LiveMasjid ↗</a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
