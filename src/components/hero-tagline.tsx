import { useEffect, useState } from "react";
import { resolveHeroTaglineSwap, type HeroTagline } from "@/lib/masjid-data";

/** Pause on the previous line before the crossfade begins. */
const HOLD_MS = 560;
/** Soft ease — deliberately slow so the change never feels snappy. */
const FADE_MS = 1700;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function TaglineLines({ tagline }: { tagline: HeroTagline }) {
  return (
    <>
      {tagline.lead}
      <br />
      <span className="accent-italic">{tagline.accent}</span>
    </>
  );
}

/** Soft crossfade between the last tagline and a fresh one on each full load. */
export function HeroTagline() {
  const [{ from, to, firstVisit }] = useState(resolveHeroTaglineSwap);
  const [showNext, setShowNext] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion()) {
      setShowNext(true);
      return;
    }
    // First visit: gentle fade-in. Refresh: hold the previous line, then crossfade.
    const delay = firstVisit ? 120 : HOLD_MS;
    const id = window.setTimeout(() => setShowNext(true), delay);
    return () => window.clearTimeout(id);
  }, [firstVisit]);

  const layer =
    "col-start-1 row-start-1 transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

  return (
    <h1 className="mt-5 grid text-4xl leading-[1.04] sm:text-5xl lg:text-6xl xl:text-7xl" suppressHydrationWarning>
      {!firstVisit && (
        <span
          className={`${layer} ${showNext ? "pointer-events-none -translate-y-1 opacity-0" : "translate-y-0 opacity-100"}`}
          style={{ transitionDuration: `${FADE_MS}ms` }}
          aria-hidden={showNext}
        >
          <TaglineLines tagline={from} />
        </span>
      )}
      <span
        className={`${layer} ${showNext ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`}
        style={{ transitionDuration: `${FADE_MS}ms` }}
        aria-hidden={!showNext}
      >
        <TaglineLines tagline={to} />
      </span>
    </h1>
  );
}
