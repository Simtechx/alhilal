import { useEffect, useRef, useState, type ReactNode } from "react";

/** Mount children once the box is near the viewport; keep a same-size shell until then. */
export function WhenNear({
  children,
  fallback,
  rootMargin = "640px 0px",
}: {
  children: ReactNode;
  fallback: ReactNode;
  rootMargin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!("IntersectionObserver" in window)) {
      setShow(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setShow(true);
        observer.disconnect();
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin]);

  return <div ref={ref}>{show ? children : fallback}</div>;
}

/** Same footprint as Mixlr / LiveMasjid players — avoids empty blocks while deferred. */
export function LivePlayerShell({ label }: { label: string }) {
  return (
    <div
      className="relative flex h-[11.5rem] min-w-0 flex-col overflow-hidden rounded-2xl bg-white text-neutral-900 sm:h-48"
      aria-hidden
    >
      <div className="flex min-h-0 min-w-0 flex-1 items-center gap-3 px-3 sm:gap-4 sm:px-4">
        <div className="h-14 w-14 shrink-0 rounded-full border border-neutral-200 bg-primary/10 sm:h-16 sm:w-16" />
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold tracking-wide text-neutral-300 sm:text-lg">IHILAL</p>
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-neutral-400">{label}</p>
          <p className="mt-1.5">
            <span className="inline-flex rounded-full bg-neutral-300 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-white">
              Ready
            </span>
          </p>
        </div>
      </div>
      <div className="flex h-12 items-center gap-2 bg-neutral-200 px-3 sm:px-4">
        <div className="h-8 w-8 rounded-full bg-neutral-300/80" />
        <div className="h-3 flex-1 rounded bg-neutral-300/80" />
      </div>
    </div>
  );
}
