import { useEffect, useRef, useState } from "react";
import { heroSlides } from "@/lib/masjid-data";

/* 1. Timing — short first hold, then 4s crossfade */
const ENTRY_HOLD_MS = 1500;
const FADE_MS = 4000;
const HOLD_MS = 10_000;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function preload(src: string) {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
}

/* 2. Hero — slide 0 visible immediately; only current + next in the DOM */
export function HeroPhotos() {
  const [index, setIndex] = useState(0);
  const [incoming, setIncoming] = useState<number | null>(null);
  const [fadeOn, setFadeOn] = useState(false);
  const [firstReady, setFirstReady] = useState(false);
  const firstHold = useRef(true);

  useEffect(() => {
    if (incoming === null) return;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setFadeOn(true));
    });
    return () => cancelAnimationFrame(id);
  }, [incoming]);

  useEffect(() => {
    const first = heroSlides[0];
    if (!first) return;
    const img = new Image();
    img.src = first.src;
    if (img.complete) {
      setFirstReady(true);
      return;
    }
    img.onload = () => setFirstReady(true);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || heroSlides.length < 2) return;

    let cancelled = false;
    let holdId = 0;
    let fadeId = 0;
    const next = (index + 1) % heroSlides.length;
    const nextSlide = heroSlides[next];
    if (nextSlide) preload(nextSlide.src);

    const wait = HOLD_MS + (firstHold.current ? ENTRY_HOLD_MS : 0);
    firstHold.current = false;

    holdId = window.setTimeout(() => {
      if (cancelled || !nextSlide) return;
      setFadeOn(false);
      setIncoming(next);
      fadeId = window.setTimeout(() => {
        if (cancelled) return;
        setIndex(next);
        setIncoming(null);
        setFadeOn(false);
      }, FADE_MS);
    }, wait);

    return () => {
      cancelled = true;
      window.clearTimeout(holdId);
      window.clearTimeout(fadeId);
    };
  }, [index]);

  const layers = incoming === null ? [index] : [index, incoming];

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border-[1mm] border-champagne bg-surface-3 lg:aspect-[5/4]">
      {layers.map((slideIndex) => {
        const slide = heroSlides[slideIndex];
        if (!slide) return null;
        const isBase = slideIndex === index;
        const visible = isBase ? !fadeOn : fadeOn;
        const first = slideIndex === 0 && index === 0 && incoming === null;
        const show = visible && (!first || firstReady);
        return (
          <img
            key={slide.src}
            src={slide.src}
            alt={isBase ? slide.alt : ""}
            aria-hidden={isBase ? undefined : true}
            fetchPriority={slideIndex === 0 && index === 0 ? "high" : "low"}
            loading={slideIndex === 0 && index === 0 ? "eager" : "lazy"}
            decoding="async"
            onLoad={() => {
              if (slideIndex === 0) setFirstReady(true);
            }}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity ease-[cubic-bezier(0.22,1,0.36,1)] ${slide.position} ${show ? "z-[1] opacity-100" : "z-0 opacity-0"}`}
            style={{ transitionDuration: first || incoming === null ? (first ? "280ms" : "0ms") : `${FADE_MS}ms` }}
          />
        );
      })}
    </div>
  );
}
