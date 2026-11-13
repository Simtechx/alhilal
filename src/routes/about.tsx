import { createFileRoute } from "@tanstack/react-router";
import { HeroPhotos } from "@/components/hero-photos";
import { PageHeader } from "@/components/site-shell";
import { gallery, heroSlides, story } from "@/lib/masjid-data";

export const Route = createFileRoute("/about")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Our Story — Masjid Al Hilal" },
      { name: "description", content: "Masjid Al Hilal was completed by the Al-Hilal Trust in 2004, on the former Admiral Hotel site in Overport, Durban." },
      { property: "og:title", content: "Our Story — Masjid Al Hilal" },
      { property: "og:description", content: "Masjid Al Hilal was completed by the Al-Hilal Trust in 2004, on the former Admiral Hotel site in Overport, Durban." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "preload", href: heroSlides[0].src, as: "image" }],
  }),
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
