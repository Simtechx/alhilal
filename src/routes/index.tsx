import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Play, Radio } from "lucide-react";
import masjid from "@/assets/masjid.webp.asset.json";
import { SiteShell } from "@/components/site-shell";
import { NextJamaatPill, SalaahGrid } from "@/components/salaah";
import { JumuahCard, RecordingList, NoticeList, QuickAccess } from "@/components/sections";
import { links } from "@/lib/masjid-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Masjid Al Hilal — Overport, Durban" },
      { name: "description", content: "Salaah times, Jumuah, live audio and community services from Masjid Al Hilal in Overport, Durban." },
      { property: "og:title", content: "Masjid Al Hilal — Overport, Durban" },
      { property: "og:description", content: "A place of worship. A centre of guidance. Serving the community since 2004." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Section({ eyebrow, title, accent, children, action }: { eyebrow: string; title: string; accent?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-3 text-4xl md:text-5xl">{title} {accent && <span className="accent-italic">{accent}</span>}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Index() {
  return (
    <SiteShell>
      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-10 md:px-8 lg:grid-cols-[5fr_7fr] lg:gap-16 lg:pt-16">
        <div className="fade-up">
          <p className="eyebrow">Overport · Durban</p>
          <h1 className="mt-5 text-5xl leading-[1.04] sm:text-6xl xl:text-7xl">
            A Place of Worship.<br /><span className="accent-italic">A Centre of Guidance.</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">Serving the community since 2004.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/live" className="inline-flex h-13 items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground transition hover:bg-accent"><Radio size={17} /> Listen Live</Link>
            <Link to="/audio" className="inline-flex h-13 items-center gap-2 rounded-full border border-primary/25 px-7 py-3.5 font-semibold text-primary transition hover:bg-secondary">Explore Recordings <ArrowRight size={16} /></Link>
          </div>
        </div>
        <div className="fade-up relative">
          <img src={masjid.url} alt="Masjid Al Hilal building in Overport, Durban" className="aspect-[4/3] w-full rounded-[2rem] object-cover lg:aspect-[5/4]" />
          <div className="mt-4 sm:absolute sm:bottom-6 sm:left-6 sm:mt-0"><NextJamaatPill /></div>
        </div>
      </section>

      <Section eyebrow="Today" title="Salaah" accent="Times" action={<Link to="/salaah" className="text-sm font-semibold text-primary hover:underline">Full timetable →</Link>}>
        <SalaahGrid />
      </Section>

      <section className="mx-auto grid max-w-7xl gap-6 px-5 md:px-8 lg:grid-cols-[2fr_3fr]">
        <JumuahCard />
        <div className="rounded-[2rem] border border-border bg-card p-8 md:p-10">
          <div className="mb-6 flex items-center justify-between">
            <div><p className="eyebrow">Audio</p><h2 className="mt-2 text-3xl">Latest <span className="accent-italic">Recordings</span></h2></div>
            <Link to="/audio" className="text-sm font-semibold text-primary hover:underline">View all →</Link>
          </div>
          <RecordingList limit={4} />
        </div>
      </section>

      <Section eyebrow="Community" title="Notices &" accent="Programmes">
        <NoticeList />
      </Section>

      {/* Live */}
      <section className="mx-3 rounded-[2.5rem] bg-primary text-primary-foreground md:mx-8">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-2">
          <div>
            <p className="eyebrow !text-champagne">Live Audio</p>
            <h2 className="mt-4 text-4xl md:text-6xl">Listen from <span className="italic text-champagne">wherever you are.</span></h2>
            <p className="mt-5 max-w-md opacity-75">Salaah, Bayaans and programmes broadcast live from Masjid Al Hilal.</p>
          </div>
          <div className="glass-dark rounded-3xl p-7">
            <div className="flex items-center gap-4">
              <a href={links.live} target="_blank" rel="noreferrer" aria-label="Open live stream" className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-champagne text-primary transition hover:scale-105"><Play size={24} className="ml-1" /></a>
              <div>
                <p className="font-serif text-2xl">Masjid Al Hilal Live</p>
                <p className="text-sm opacity-70">Opens the live player on ihilal.co.za</p>
              </div>
            </div>
            <p className="mt-6 border-t border-primary-foreground/15 pt-5 text-sm opacity-70">Broadcast schedule not available.</p>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 md:px-8 lg:grid-cols-2 lg:py-28">
        <div>
          <p className="eyebrow">Our Story</p>
          <h2 className="mt-4 text-4xl md:text-6xl">Two decades of service to <span className="accent-italic">Overport.</span></h2>
        </div>
        <div className="space-y-6 text-lg text-muted-foreground">
          <p>Masjid Al Hilal was established in its current form in 2004, after the transformation of the former Admiral Hotel and Liquor Store property into a masjid and Islamic Dawah Centre.</p>
          <p>The development was completed by the Al-Hilal Trust.</p>
          <div className="flex items-end gap-8 border-t border-border pt-6">
            <div><p className="font-serif text-5xl text-primary">2004</p><p className="eyebrow mt-1">Established</p></div>
            <div><p className="font-serif text-5xl text-primary">5×</p><p className="eyebrow mt-1">Daily Jamaat</p></div>
            <Link to="/about" className="ml-auto text-sm font-semibold text-primary hover:underline">Full history →</Link>
          </div>
        </div>
      </section>

      <Section eyebrow="Quick Access" title="How can we" accent="help?">
        <QuickAccess />
      </Section>
    </SiteShell>
  );
}

