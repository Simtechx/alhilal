import { pageSEO } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site-shell";
import { RecordingList } from "@/components/recording-list";
import { usePrefetchRecordings } from "@/hooks/use-prefetch-recordings";

export const Route = createFileRoute("/audio")({
  staticData: { sitemap: true },
  head: () => pageSEO("/audio", "Bayaans & Islamic Lectures \u2014 Masjid Al Hilal, Durban", "Listen to bayaans, Islamic lectures and programme recordings from Masjid Al Hilal in Overport, Durban."),
  component: AudioPage,
});

function AudioPage() {
  usePrefetchRecordings();

  return (
    <>
      <PageHeader eyebrow="Audio Library" title="Lectures &" accent="Bayaans">Play bayaans and programmes here. New recordings show up as they are added to the masjid library.</PageHeader>
      <div className="mx-auto max-w-3xl px-5 md:px-8"><RecordingList /></div>
    </>
  );
}