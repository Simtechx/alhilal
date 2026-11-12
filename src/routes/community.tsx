import { createFileRoute } from "@tanstack/react-router";
import { SiteShell, PageHeader } from "@/components/site-shell";

import { NoticeList, QuickAccess } from "@/components/sections";
export const Route = createFileRoute("/community")({
  head: () => ({ meta: [ { title: "Community — Masjid Al Hilal" }, { name: "description", content: "Notices, programmes and official applications at Masjid Al Hilal." }, { property: "og:title", content: "Community — Masjid Al Hilal" }, { property: "og:description", content: "Notices, programmes and official applications at Masjid Al Hilal." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" } ] }),
  component: () => (
    <SiteShell>
      <PageHeader eyebrow="Community" title="Notices &" accent="Services">Current notices and official masjid services. For Nikah and I'tikaaf applications, please contact the masjid office.</PageHeader>
      <div className="mx-auto max-w-7xl space-y-12 px-5 md:px-8"><NoticeList /><QuickAccess /></div>
    </SiteShell>
  ),
});
