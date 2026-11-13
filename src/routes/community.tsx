import { pageSEO } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { PageHeader } from "@/components/site-shell";
import { NoticeList, QuickAccess } from "@/components/sections";
import { links } from "@/lib/masjid-data";

export const Route = createFileRoute("/community")({
  staticData: { sitemap: true },
  head: () => pageSEO("/community", "Community Notices & Forms \u2014 Masjid Al Hilal", "Find Masjid Al Hilal community notices, Salaah updates and official Nikah and I'tikaaf application forms in Overport, Durban."),
  component: CommunityPage,
});

const forms = [
  { title: "Nikah", detail: "Application form", href: links.nikahForm },
  { title: "I'tikaaf", detail: "Application form", href: links.itikaafForm },
];

function CommunityPage() {
  return (
    <>
      <PageHeader eyebrow="Community" title="Notices &" accent="Services">Current notices from the masjid board, and the official application forms.</PageHeader>
      <div className="mx-auto max-w-7xl space-y-12 px-5 md:px-8">
        <NoticeList />
        <div>
          <p className="eyebrow">Applications</p>
          <h2 className="mt-3 text-4xl">Forms</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {forms.map((form) => (
              <a key={form.title} href={form.href} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-3xl border border-border bg-[oklch(0.945_0.006_100)] p-6 transition hover:bg-secondary">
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
    </>
  );
}
