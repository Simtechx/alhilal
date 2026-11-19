/** Client recordings cache — UI-free so routes/hooks can prefetch without pulling React trees. */
import { loadLibrary, loadRecent } from "@/lib/recordings.functions";
import { sortRecordings } from "@/lib/recordings";
import type { Recording } from "@/lib/masjid-data";

let libraryCache: Recording[] | null = null;
let fullCache = false;
let cacheAt = 0;
let recentPromise: Promise<Recording[]> | null = null;
let fullPromise: Promise<Recording[]> | null = null;
const CLIENT_FRESH_FOR = 2 * 60 * 1000;

function clientFresh() {
  return libraryCache !== null && libraryCache.length > 0 && Date.now() - cacheAt < CLIENT_FRESH_FOR;
}

function store(next: Recording[], full: boolean) {
  libraryCache = next;
  cacheAt = Date.now();
  if (full) fullCache = true;
  return next;
}

function sortMerge(current: Recording[], incoming: Recording[]) {
  const map = new Map(current.map((item) => [item.url, item]));
  for (const item of incoming) map.set(item.url, item);
  return sortRecordings([...map.values()]);
}

function refreshRecent() {
  recentPromise ??= loadRecent()
    .then((next) =>
      store(fullCache && libraryCache && libraryCache.length > next.length ? sortMerge(libraryCache, next) : next, false),
    )
    .catch((error: unknown) => {
      recentPromise = null;
      throw error;
    })
    .finally(() => {
      recentPromise = null;
    });
  return recentPromise;
}

function refreshFull() {
  fullPromise ??= loadLibrary()
    .then((next) => store(next, true))
    .catch((error: unknown) => {
      fullPromise = null;
      throw error;
    })
    .finally(() => {
      fullPromise = null;
    });
  return fullPromise;
}

export function requestLibrary(full: boolean) {
  if (full) {
    if (fullCache && clientFresh() && libraryCache) {
      void refreshFull();
      return Promise.resolve(libraryCache);
    }
    return refreshFull();
  }
  if (clientFresh() && libraryCache) {
    void refreshRecent();
    return Promise.resolve(libraryCache);
  }
  return refreshRecent();
}

export function peekLibraryCache() {
  return libraryCache;
}

/** Prefetch recent recordings — call only from / and /audio. */
export function prefetchRecordings() {
  if (typeof window === "undefined") return;
  void requestLibrary(false).catch(() => undefined);
}
