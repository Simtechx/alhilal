import { useEffect, useState } from "react";
import { heroSlides } from "@/lib/masjid-data";

export function HeroPhotos() {
  const [index, setIndex] = useState(0);
  const [primed, setPrimed] = useState(false);
  const upcoming = (index + 1) % heroSlides.length;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || heroSlides.length < 2) return;
    const id = setInterval(() => setIndex((current) => (current + 1) % heroSlides.length), 10_000);
    return () => clearInterval(id);
  }, []);

  const shown = !primed || index === upcoming ? [index] : [index, upcoming];

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border-[1mm] border-champagne lg:aspect-[5/4]">
      {shown.map((slideIndex) => {
        const slide = heroSlides[slideIndex];
        if (!slide) return null;
        const current = slideIndex === index;
        return (
          <img
            key={slide.src}
            src={slide.src}
            alt={current ? slide.alt : ""}
            aria-hidden={current ? undefined : true}
            fetchPriority={current ? "high" : "low"}
            loading={current ? "eager" : "lazy"}
            decoding="async"
            onLoad={current ? () => setPrimed(true) : undefined}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${slide.position} ${current ? "opacity-100" : "opacity-0"}`}
          />
        );
      })}
    </div>
  );
}
