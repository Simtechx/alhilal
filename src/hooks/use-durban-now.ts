import { useEffect, useState } from "react";
import { durbanNow } from "@/lib/masjid-data";

/** One shared Durban clock for every consumer on the page. */
const listeners = new Set<() => void>();
let shared: number | null = null;
let timer: number | null = null;

function publish() {
  shared = durbanNow();
  for (const listener of listeners) listener();
}

function start() {
  if (timer !== null || typeof window === "undefined") return;
  publish();
  timer = window.setInterval(publish, 1000);
}

function stop() {
  if (listeners.size > 0 || timer === null || typeof window === "undefined") return;
  window.clearInterval(timer);
  timer = null;
}

export function useDurbanNow() {
  // Always seed with a real clock so the hero pill / grid never flash empty.
  const [now, setNow] = useState(() => shared ?? durbanNow());

  useEffect(() => {
    const onTick = () => setNow(shared ?? durbanNow());
    listeners.add(onTick);
    start();
    onTick();
    return () => {
      listeners.delete(onTick);
      stop();
    };
  }, []);

  return now;
}
