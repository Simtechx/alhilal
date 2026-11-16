import { useEffect, useRef, useState } from "react";
import { heroSlides } from "@/lib/masjid-data";

/* 1. Timing — short first entrance, then 4s crossfade in/out */
const ENTRY_MS = 1500;
const FADE_MS = 4000;
const HOLD_MS = 10_000;

/* 2. Prefetch next frame before crossfade (decode behind the current image) */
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

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* 3. Hero slideshow — all frames stay mounted so opacity can crossfade both ways */
export function HeroPhotos() {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [crossfading, setCrossfading] = useState(false);
  const firstHold = useRef(true);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setRevealed(true);
      return;
    }
    const first = heroSlides[0];
    if (!first) {
      setRevealed(true);
      return;
    }
    let cancelled = false;
    void preload(first.src).then(() => {
      if (cancelled) return;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!cancelled) setRevealed(true);
        });
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!revealed || prefersReducedMotion() || heroSlides.length < 2) return;

    let cancelled = false;
    let holdId = 0;
    let fadeId = 0;
    const next = (index + 1) % heroSlides.length;
    const nextSlide = heroSlides[next];
    if (nextSlide) void preload(nextSlide.src);

    const wait = HOLD_MS + (firstHold.current ? ENTRY_MS : 0);
    firstHold.current = false;

    holdId = window.setTimeout(() => {
      void (async () => {
        if (nextSlide) await preload(nextSlide.src);
        if (cancelled || !nextSlide) return;
        // Lock 4s duration on every layer, then swap opacity so both fade.
        setCrossfading(true);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (cancelled) return;
            setIndex(next);
            fadeId = window.setTimeout(() => {
              if (!cancelled) setCrossfading(false);
            }, FADE_MS + 80);
          });
        });
      })();
    }, wait);

    return () => {
      cancelled = true;
      window.clearTimeout(holdId);
      window.clearTimeout(fadeId);
    };
  }, [index, revealed]);

  const duration = crossfading ? FADE_MS : ENTRY_MS;

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border-[1mm] border-champagne bg-surface-3 lg:aspect-[5/4]">
      {heroSlides.map((slide, slideIndex) => {
        const current = slideIndex === index;
        const visible = revealed && current;
        return (
          <img
            key={slide.src}
            src={slide.src}
            alt={current ? slide.alt : ""}
            aria-hidden={current ? undefined : true}
            fetchPriority={slideIndex === 0 ? "high" : "low"}
            loading={slideIndex === 0 ? "eager" : "lazy"}
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity ease-[cubic-bezier(0.22,1,0.36,1)] ${slide.position} ${visible ? "z-[1] opacity-100" : "z-0 opacity-0"}`}
            style={{ transitionDuration: `${duration}ms` }}
          />
        );
      })}
    </div>
  );
}
