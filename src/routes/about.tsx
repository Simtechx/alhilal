import { pageSEO } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { HeroPhotos } from "@/components/hero-photos";
import { PageHeader } from "@/components/site-shell";
import { gallery, heroSlides, story } from "@/lib/masjid-data";

export const Route = createFileRoute("/about")({
  staticData: { sitemap: true },
  head: () => {
    const seo = pageSEO("/about", "Our Story & Gallery \u2014 Masjid Al Hilal, Overport", "Discover the history of Masjid Al Hilal and the Al-Hilal Trust in Overport, Durban, serving the community since 2004. View masjid photos.");
    return {
      ...seo,
      links: [...seo.links, { rel: "preload", href: heroSlides[0].src, as: "image" }],
    };
  },
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="Our Story" title="Two decades of service to" accent="Overport.">{story.lead}</PageHeader>
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-2">
        <HeroPhotos />
        <div className="space-y-6 text-lg text-muted-foreground">
          {story.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <p className="font-serif text-6xl text-primary">2004</p>
        </div>
      </div>
      <section id="gallery" className="later mx-auto max-w-7xl px-5 pt-20 md:px-8">
        <p className="eyebrow">Gallery</p>
        <h2 className="mt-3 text-4xl md:text-5xl">The masjid <span className="accent-italic">in pictures</span></h2>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {gallery.map((photo) => (
            <img key={photo.src} src={photo.src} alt={photo.alt} loading="lazy" decoding="async" fetchPriority="low" className="aspect-[4/3] w-full rounded-2xl object-cover" />
          ))}
        </div>
      </section>
    </>
  );
}
