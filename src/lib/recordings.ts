import { recordingCatalogue, type Recording } from "@/lib/masjid-data";

const MONTHS: Record<string, number> = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

type PlaylistTrack = {
  src?: string;
  title?: string;
  meta?: { artist?: string; length_formatted?: string };
};

export function yearPages(html: string): string[] {
  const years = new Set<string>();
  for (const match of html.matchAll(/href="(\d{4}\.html)"/g)) {
    if (match[1]) years.add(match[1]);
  }
  return [...years].sort((a, b) => b.localeCompare(a));
}

export function categoryPages(html: string, year: string): { href: string; title: string }[] {
  const found: { href: string; title: string }[] = [];
  const pattern = new RegExp(`href="(${year}[a-z0-9-]+\\.html)" class="doctor-two__btn2">([\\s\\S]*?)</a>`, "gi");
  for (const match of html.matchAll(pattern)) {
    const href = match[1];
    const title = match[2]?.match(/doctor-two__btn-title">\s*([^<]+)/)?.[1]?.replace(/\s+/g, " ").trim();
    if (!href || !title) continue;
    found.push({ href, title });
  }
  return found;
}

export function playlistUrls(html: string): string[] {
  const urls = new Set<string>();
  for (const match of html.matchAll(/<iframe[^>]*\ssrc="([^"]*soundupload\.co\.za\/alhilal\/[^"]+)"/gi)) {
    if (!match[1]) continue;
    const url = decode(match[1]).replace(/\/?$/, "/");
    urls.add(url);
  }
  return [...urls];
}

export function tracksFromPlaylist(html: string): PlaylistTrack[] {
  const tracks: PlaylistTrack[] = [];
  for (const match of html.matchAll(/<script type="application\/json" class="wp-playlist-script">([\s\S]*?)<\/script>/g)) {
    try {
      if (!match[1]) continue;
      const data = JSON.parse(match[1]) as { tracks?: PlaylistTrack[] };
      if (data.tracks) tracks.push(...data.tracks);
    } catch {
      // Skip a playlist block that is not valid JSON.
    }
  }
  return tracks;
}

export function recordingFromTrack(track: PlaylistTrack, year: string, category: string): Recording | null {
  if (!track.src || !track.title) return null;
  const parts = track.title.split(/\s+-\s+/).map((part) => part.trim()).filter(Boolean);
  const first = parts[0];
  const dated = first && parseTitleDate(first) > 0 ? first : year;
  const speaker = parts.length >= 3 ? parts.slice(2).join(" - ") : track.meta?.artist?.trim() || "Masjid Al Hilal";
  const recording: Recording = {
    id: track.src,
    title: track.title,
    speaker,
    date: dated,
    url: track.src,
    category,
    year,
  };
  const duration = track.meta?.length_formatted;
  if (duration) recording.duration = duration;
  return recording;
}

export function sortRecordings(recordings: Recording[]): Recording[] {
  return [...recordings].sort((a, b) => parseTitleDate(b.date) - parseTitleDate(a.date) || b.date.localeCompare(a.date));
}

function parseTitleDate(text: string): number {
  const match = text.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  const day = match?.[1];
  const monthName = match?.[2];
  const year = match?.[3];
  if (!day || !monthName || !year) return 0;
  const month = MONTHS[monthName.toLowerCase()];
  if (month === undefined) return 0;
  return Date.UTC(Number(year), month, Number(day));
}

function decode(value: string): string {
  return value.replace(/&amp;/g, "&");
}

async function readPage(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(12_000), cache: "no-store" });
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

type LibraryCache = { at: number; recordings: Recording[]; complete: boolean };

let cache: LibraryCache | null = null;
let libraryTask: Promise<Recording[]> | null = null;
let recentTask: Promise<Recording[]> | null = null;
/** Keep short so new lectures on soundupload appear quickly. */
const FRESH_FOR = 2 * 60 * 1000;

function fresh(entry: LibraryCache | null): entry is LibraryCache {
  return entry !== null && Date.now() - entry.at < FRESH_FOR && entry.recordings.length > 0;
}

function newestStamp(recordings: Recording[]): number {
  return recordings.reduce((max, recording) => Math.max(max, parseTitleDate(recording.date)), 0);
}

function remember(recordings: Recording[], complete: boolean): Recording[] {
  const seen = new Set<string>();
  const unique: Recording[] = [];
  for (const recording of recordings) {
    if (seen.has(recording.url)) continue;
    seen.add(recording.url);
    unique.push(recording);
  }
  const sorted = sortRecordings(unique);
  if (sorted.length === 0) return cache?.recordings ?? [];

  const previous = cache;
  const richer = !previous || sorted.length >= previous.recordings.length;
  const newer = !previous || newestStamp(sorted) >= newestStamp(previous.recordings);
  if (previous?.complete && !complete && richer && newer && fresh(previous)) {
    // Keep the full library while a recent-year refresh is in flight, but still merge any newer URLs.
    const merged = new Map(previous.recordings.map((item) => [item.url, item]));
    for (const item of sorted) merged.set(item.url, item);
    const next = sortRecordings([...merged.values()]);
    cache = { at: Date.now(), recordings: next, complete: true };
    return next;
  }

  cache = { at: Date.now(), recordings: sorted, complete: complete || Boolean(previous?.complete && richer) };
  return cache.recordings;
}

async function loadYear(file: string): Promise<Recording[]> {
  const year = file.slice(0, 4);
  const page = await readPage(new URL(file, recordingCatalogue).href);
  if (!page) return [];
  const groups = await Promise.all(categoryPages(page, year).map(async (category) => {
    const categoryPage = await readPage(new URL(category.href, recordingCatalogue).href);
    if (!categoryPage) return [] as Recording[];
    const playlists = await Promise.all(playlistUrls(categoryPage).map((url) => readPage(url)));
    return playlists.flatMap((body) => (body ? tracksFromPlaylist(body) : []))
      .map((track) => recordingFromTrack(track, year, category.title))
      .filter((item): item is Recording => item !== null);
  }));
  return groups.flat();
}

function refreshRecent(): Promise<Recording[]> {
  recentTask ??= loadRecentYear().finally(() => { recentTask = null; });
  return recentTask;
}

/** Newest year only, so the home list can paint before the older years finish. */
export function fetchRecent(): Promise<Recording[]> {
  if (fresh(cache)) {
    void refreshRecent();
    if (!cache.complete) void fetchLibrary();
    return Promise.resolve(cache.recordings);
  }
  return refreshRecent();
}

async function loadRecentYear(): Promise<Recording[]> {
  const index = await readPage(recordingCatalogue);
  if (!index) return cache?.recordings ?? [];
  const files = yearPages(index);
  const newest = files[0];
  if (!newest) return [];
  const sorted = remember(await loadYear(newest), files.length <= 1);
  if (!cache?.complete) void fetchLibrary();
  return sorted;
}

/** Read the masjid year pages and the playlists they embed. Cached briefly so a new upload shows up on the next refresh. */
export function fetchLibrary(): Promise<Recording[]> {
  if (fresh(cache) && cache.complete) {
    void refreshLibrary();
    return Promise.resolve(cache.recordings);
  }
  return refreshLibrary();
}

function refreshLibrary(): Promise<Recording[]> {
  libraryTask ??= loadAllYears().finally(() => { libraryTask = null; });
  return libraryTask;
}

async function loadAllYears(): Promise<Recording[]> {
  const index = await readPage(recordingCatalogue);
  if (!index) return cache?.recordings ?? [];
  const years = await Promise.all(yearPages(index).map((file) => loadYear(file)));
  return remember(years.flat(), true);
}
