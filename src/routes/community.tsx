import { createFileRoute } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { SiteShell, PageHeader } from "@/components/site-shell";
import { NoticeList, QuickAccess } from "@/components/sections";
import { links } from "@/lib/masjid-data";

export const Route = createFileRoute("/community")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Community — Masjid Al Hilal" },
      { name: "description", content: "Notices, Nikah and I'tikaaf forms from Masjid Al Hilal." },
      { property: "og:title", content: "Community — Masjid Al Hilal" },
      { property: "og:description", content: "Notices, Nikah and I'tikaaf forms from Masjid Al Hilal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CommunityPage,
});

const forms = [
  { title: "Nikah", detail: "Application form", href: links.nikahForm },
  { title: "I'tikaaf", detail: "Application form", href: links.itikaafForm },
];

function CommunityPage() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Community" title="Notices &" accent="Services">Current notices from the masjid board, and the official application forms.</PageHeader>
      <div className="mx-auto max-w-7xl space-y-12 px-5 md:px-8">
        <NoticeList />
        <div>
          <p className="eyebrow">Applications</p>
          <h2 className="mt-3 text-4xl">Forms</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {forms.map((form) => (
              <a key={form.title} href={form.href} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-3xl border border-border bg-card p-6 transition hover:bg-secondary">
                <FileText className="text-teal" />
                <div>
                  <p className="font-serif text-2xl">{form.title}</p>
                  <p className="text-sm text-muted-foreground">{form.detail} · PDF</p>
                </div>
              </a>
            ))}
          </div>
        </div>
        <QuickAccess />
      </div>
    </SiteShell>
  );
}
