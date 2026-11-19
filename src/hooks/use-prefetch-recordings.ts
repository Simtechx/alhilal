import { useEffect } from "react";
import { prefetchRecordings } from "@/lib/recordings-cache";

/** Prefetch recent recordings once on audio-facing routes (after first paint). */
export function usePrefetchRecordings() {
  useEffect(() => {
    const run = () => prefetchRecordings();
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(run, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(run, 200);
    return () => window.clearTimeout(id);
  }, []);
}
