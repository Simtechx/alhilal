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
    if (match[1]) urls.add(decode(match[1]));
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
    const response = await fetch(url, { signal: AbortSignal.timeout(12_000) });
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

let cache: { at: number; recordings: Recording[] } | null = null;
const FRESH_FOR = 10 * 60 * 1000;

/** Read the masjid year pages and the playlists they embed. Cached briefly so a new upload shows up on the next refresh. */
export async function fetchLibrary(): Promise<Recording[]> {
  if (cache && Date.now() - cache.at < FRESH_FOR) return cache.recordings;

  const index = await readPage(recordingCatalogue);
  if (!index) return cache?.recordings ?? [];

  const seen = new Set<string>();
  const recordings: Recording[] = [];
  const years = await Promise.all(yearPages(index).map(async (file) => {
    const year = file.slice(0, 4);
    const page = await readPage(new URL(file, recordingCatalogue).href);
    if (!page) return [] as Recording[];
    const groups = await Promise.all(categoryPages(page, year).map(async (category) => {
      const categoryPage = await readPage(new URL(category.href, recordingCatalogue).href);
      if (!categoryPage) return [] as Recording[];
      const playlists = await Promise.all(playlistUrls(categoryPage).map((url) => readPage(url)));
      return playlists.flatMap((body) => (body ? tracksFromPlaylist(body) : []))
        .map((track) => recordingFromTrack(track, year, category.title))
        .filter((item): item is Recording => item !== null);
    }));
    return groups.flat();
  }));

  for (const recording of years.flat()) {
    if (seen.has(recording.url)) continue;
    seen.add(recording.url);
    recordings.push(recording);
  }

  const sorted = sortRecordings(recordings);
  if (sorted.length > 0) cache = { at: Date.now(), recordings: sorted };
  return sorted.length > 0 ? sorted : cache?.recordings ?? [];
}
