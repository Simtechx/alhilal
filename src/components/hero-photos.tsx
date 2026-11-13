import { useEffect, useState } from "react";
import { heroSlides } from "@/lib/masjid-data";

export function HeroPhotos() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || heroSlides.length < 2) return;
    const id = setInterval(() => setIndex((current) => (current + 1) % heroSlides.length), 10_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border-[1mm] border-champagne lg:aspect-[5/4]">
      {heroSlides.map((slide, i) => (
        <img
          key={slide.src}
          src={slide.src}
          alt={i === index ? slide.alt : ""}
          aria-hidden={i === index ? undefined : true}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${slide.position} ${i === index ? "opacity-100" : "opacity-0"}`}
        />
      ))}
    </div>
  );
}
