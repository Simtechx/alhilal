import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Radio } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { HeroPhotos } from "@/components/hero-photos";
import { LiveMasjidPlayer } from "@/components/live-masjid-player";
import { MixlrEmbed } from "@/components/mixlr-player";
import { NextJamaatPill, SalaahGrid } from "@/components/salaah";
import { JumuahCard, RecordingList, NoticeList, QuickAccess } from "@/components/sections";
import { heroSlides, links, story } from "@/lib/masjid-data";

/* 1. Route */
export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Masjid Al Hilal — Overport, Durban" },
      { name: "description", content: "Salaah times, Jumuah, live audio and community services from Masjid Al Hilal in Overport, Durban." },
      { property: "og:title", content: "Masjid Al Hilal — Overport, Durban" },
      { property: "og:description", content: "A place of worship. A centre of guidance. Serving the community since 2004." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "preload", href: heroSlides[0].src, as: "image" }],
  }),
  component: Index,
});

/* 2. Section helpers */
function Section({ eyebrow, title, accent, children, action }: { eyebrow: string; title: string; accent?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl">{title} {accent && <span className="accent-italic">{accent}</span>}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function WhenNear({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!("IntersectionObserver" in window)) {
      setShow(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setShow(true);
      observer.disconnect();
    }, { rootMargin: "240px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className="min-h-44">{show ? children : null}</div>;
}

/* 3. Home composition */
function Index() {
  return (
    <>
      {/* 3a. Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-10 md:px-8 lg:grid-cols-[5fr_7fr] lg:gap-16 lg:pt-16">
        <div>
          <p className="eyebrow">Overport · Durban</p>
          <h1 className="mt-5 text-4xl leading-[1.04] sm:text-5xl lg:text-6xl xl:text-7xl">
            A Place of Inspiration.<br /><span className="accent-italic">A Centre of Guidance.</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">Serving the community since 2004.</p>
          <div className="mt-9 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3">
            <Link to="/live" className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-accent sm:min-h-12 sm:gap-2 sm:px-7 sm:py-3.5 sm:text-base"><Radio size={16} className="shrink-0" /> Listen Live</Link>
            <Link to="/audio" className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-primary/25 px-3 py-3 text-sm font-semibold text-primary transition hover:bg-secondary sm:min-h-12 sm:gap-2 sm:px-7 sm:py-3.5 sm:text-base"><span className="sm:hidden">Recordings</span><span className="hidden sm:inline">Explore Recordings</span> <ArrowRight size={15} className="shrink-0" /></Link>
          </div>
        </div>
        <div className="relative">
          <HeroPhotos />
          <div className="relative z-10 mt-4 sm:absolute sm:bottom-6 sm:left-6 sm:mt-0"><NextJamaatPill /></div>
        </div>
      </section>

      <Section eyebrow="Today" title="Salaah" accent="Times" action={<Link to="/salaah" className="text-sm font-semibold text-primary hover:underline">Full timetable →</Link>}>
        <SalaahGrid />
      </Section>

      <section className="mx-auto grid max-w-7xl gap-6 px-5 md:px-8 lg:grid-cols-[2fr_3fr]">
        <JumuahCard />
        <div className="rounded-[2rem] border border-border bg-[oklch(0.86_0.012_85)] p-8 md:p-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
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
      <section className="mx-3 overflow-hidden rounded-[2rem] border-[0.5mm] border-champagne bg-primary text-primary-foreground sm:rounded-[2.5rem] md:mx-8">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 md:px-10 md:py-24">
          <div>
            <p className="eyebrow !text-champagne">Live Audio</p>
            <h2 className="mt-4 text-3xl sm:text-4xl lg:text-6xl">Listen from <span className="italic text-champagne">wherever you are.</span></h2>
            <p className="mt-5 max-w-xl opacity-75">Salaah, Bayaans and programmes broadcast live from Masjid Al Hilal.</p>
          </div>
          <div className="mt-8 grid min-w-0 gap-5 sm:mt-10 sm:gap-6 lg:grid-cols-2">
            <div className="glass-dark flex h-full min-w-0 flex-col overflow-hidden rounded-3xl p-4 sm:p-7">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-champagne">Mixlr</p>
              <WhenNear>
                <MixlrEmbed lazy />
              </WhenNear>
              <p className="mt-4 text-sm leading-relaxed opacity-70">Live from the masjid on Mixlr. <a href={links.live} target="_blank" rel="noreferrer" className="underline underline-offset-4">Open Mixlr ↗</a></p>
            </div>
            <div className="glass-dark flex h-full min-w-0 flex-col overflow-hidden rounded-3xl p-4 sm:p-7">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-champagne">LiveMasjid</p>
              <WhenNear><LiveMasjidPlayer /></WhenNear>
              <p className="mt-4 text-sm leading-relaxed opacity-70">Second stream on LiveMasjid. <a href={links.liveMasjid} target="_blank" rel="noreferrer" className="underline underline-offset-4">Open LiveMasjid ↗</a></p>
            </div>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 md:px-8 lg:grid-cols-2 lg:py-28">
        <div>
          <p className="eyebrow">Our Story</p>
          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-6xl">Two decades of service to <span className="accent-italic">Overport.</span></h2>
        </div>
        <div className="space-y-6 text-lg text-muted-foreground">
          {story.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <div className="flex flex-wrap items-end gap-x-8 gap-y-4 border-t border-border pt-6">
            <div><p className="font-serif text-4xl text-primary sm:text-5xl">2004</p><p className="eyebrow mt-1">Established</p></div>
            <div><p className="font-serif text-4xl text-primary sm:text-5xl">5×</p><p className="eyebrow mt-1">Daily Jamaat</p></div>
            <Link to="/about" className="text-sm font-semibold text-primary hover:underline sm:ml-auto">Full history →</Link>
          </div>
        </div>
      </section>

      <Section eyebrow="Quick Access" title="How can we" accent="help?">
        <QuickAccess />
      </Section>
    </>
  );
}

