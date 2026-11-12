import { createFileRoute } from "@tanstack/react-router";
import masjid from "@/assets/masjid.webp.asset.json";
import { SiteShell, PageHeader } from "@/components/site-shell";
export const Route = createFileRoute("/about")({
  head: () => ({ meta: [ { title: "Our Story — Masjid Al Hilal" }, { name: "description", content: "The history of Masjid Al Hilal and the Al-Hilal Trust in Overport, Durban." }, { property: "og:title", content: "Our Story — Masjid Al Hilal" }, { property: "og:description", content: "The history of Masjid Al Hilal and the Al-Hilal Trust in Overport, Durban." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" } ] }),
  component: () => (
    <SiteShell>
      <PageHeader eyebrow="Our Story" title="Two decades of service to" accent="Overport." />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-2">
        <img src={masjid.url} alt="Masjid Al Hilal" className="aspect-[4/3] w-full rounded-[2rem] object-cover" />
        <div className="space-y-6 text-lg text-muted-foreground">
          <p>Masjid Al Hilal was established in its current form in 2004, after the transformation of the former Admiral Hotel and Liquor Store property into a masjid and Islamic Dawah Centre.</p>
          <p>The development was completed by the Al-Hilal Trust, and the masjid continues to serve local Musallis and listeners around the world.</p>
          <p className="font-serif text-6xl text-primary">2004</p>
        </div>
      </div>
    </SiteShell>
  ),
});
