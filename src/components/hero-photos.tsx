import { useEffect, useState } from "react";
import { heroSlides } from "@/lib/masjid-data";

/* 1. Timing */
const FADE_MS = 1000;
const HOLD_MS = 10_000;

/* 2. Prefetch next frame before crossfade (avoids blank flash) */
function preload(src: string) {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = "async";
    const finish = async () => {
      try {
        if (typeof img.decode === "function") await img.decode();
      } catch {
        /* already paint-ready */
      }
      resolve();
    };
    img.onload = () => void finish();
    img.onerror = () => resolve();
    img.src = src;
    if (img.complete) void finish();
  });
}

/* 3. Hero slideshow */
export function HeroPhotos() {
  const [index, setIndex] = useState(0);
  const [outgoing, setOutgoing] = useState<number | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || heroSlides.length < 2) return;

    let cancelled = false;
    let holdId = 0;
    let fadeId = 0;
    const next = (index + 1) % heroSlides.length;
    const nextSlide = heroSlides[next];
    if (nextSlide) void preload(nextSlide.src);

    holdId = window.setTimeout(() => {
      void (async () => {
        if (nextSlide) await preload(nextSlide.src);
        if (cancelled || !nextSlide) return;
        setOutgoing(index);
        setIndex(next);
        fadeId = window.setTimeout(() => {
          if (!cancelled) setOutgoing(null);
        }, FADE_MS + 80);
      })();
    }, HOLD_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(holdId);
      window.clearTimeout(fadeId);
    };
  }, [index]);

  const layers = outgoing === null ? [index] : [outgoing, index];

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border-[1mm] border-champagne lg:aspect-[5/4]">
      {layers.map((slideIndex) => {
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
            loading="eager"
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity ease-in-out ${slide.position} ${current ? "z-[1] opacity-100" : "z-0 opacity-0"}`}
            style={{ transitionDuration: `${FADE_MS}ms` }}
          />
        );
      })}
    </div>
  );
}
