import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Download, FileText, Headphones, Image, MapPin, Megaphone, Pause, Play } from "lucide-react";
import { jumuah, lectureFileUrl, links, nextFriday, notices, type Recording } from "@/lib/masjid-data";
import { loadLibrary, loadRecent } from "@/lib/recordings.functions";
import { sortRecordings } from "@/lib/recordings";
import { useAudio } from "./audio-player";
import { useEffect, useState } from "react";

/* 1. Jumuah */
export function JumuahCard() {
  const [date, setDate] = useState<string>("");
  useEffect(() => setDate(nextFriday().toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long" })), []);
  const confirmed = jumuah.times.filter((t) => t.time);
  return (
    <div className="relative overflow-hidden rounded-[2rem] border-[0.5mm] border-champagne bg-ink p-8 text-ink-foreground md:p-10">
      <img src="/nu/06_nuHilal.webp" alt="" aria-hidden loading="lazy" decoding="async" className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[72%_28%] opacity-30" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/82 to-ink/55" aria-hidden />
      <div className="relative text-center md:text-left">
        <p className="eyebrow !text-champagne">This Friday</p>
        <h2 className="mt-3 text-5xl sm:text-6xl lg:text-7xl"><span className="italic text-champagne">Jumuah</span></h2>
        <p className="mt-2 min-h-6 text-ink-foreground/70">{date || "\u00a0"}</p>
        <div className="mt-8 border-t border-ink-foreground/15 pt-6">
          <p className="eyebrow !text-champagne">Speaker</p>
          <p className="mt-2 font-serif text-2xl">{jumuah.speaker ?? "Speaker to be confirmed."}</p>
        </div>
        {confirmed.length > 0 ? (
          <dl className="mt-6 grid grid-cols-2 gap-4">
            {confirmed.map((t) => (
              <div key={t.label} className="text-center md:text-left">
                <dt className="eyebrow">{t.label}</dt>
                <dd className="tnum mt-1 font-serif text-2xl">{t.time}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-6 text-sm text-ink-foreground/70">Friday times will be published once confirmed.</p>
        )}
        {jumuah.note && <p className="mt-6 text-sm text-ink-foreground/70">{jumuah.note}</p>}
        <p className="mt-4 text-sm text-ink-foreground/70">
          Friday Esha only: 30 mins after normal Esha time. On the board it shows as <span className="text-champagne">Esha Friday</span>.
        </p>
      </div>
    </div>
  );
}

/* 2. Recording cards + library cache */
function downloadName(recording: Recording) {
  const leaf = decodeURIComponent(recording.url.split("/").pop()?.split("?")[0] ?? "");
  if (leaf.includes(".")) return leaf;
  const safe = recording.title.replace(/[\\/:*?"<>|]+/g, "").trim() || "recording";
  return `${safe}.mp3`;
}

function RecordingCard({ recording }: { recording: Recording }) {
  const { current, playing, play } = useAudio();
  const on = current?.id === recording.id && playing;
  const detail = [recording.category, recording.date, recording.duration].filter(Boolean).join(" · ");
  return (
    <article className="flex min-w-0 items-start gap-3 rounded-2xl border-[0.4mm] border-champagne bg-[oklch(0.945_0.006_100)] px-3 py-3 shadow-soft transition hover:bg-surface sm:items-center sm:gap-4 sm:px-4">
      <button onClick={() => play(recording)} aria-label={on ? `Pause ${recording.title}` : `Play ${recording.title}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-primary/25 text-primary hover:bg-primary hover:text-primary-foreground">
        {on ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-medium leading-snug lg:truncate lg:text-base">{recording.title}</p>
        <p className="mt-1 break-words text-xs leading-snug text-foreground/80 lg:hidden">{recording.speaker}</p>
        {detail ? <p className="mt-0.5 break-words text-xs leading-snug text-muted-foreground lg:hidden">{detail}</p> : null}
        <p className="hidden truncate text-sm text-muted-foreground lg:block">{recording.speaker}{detail ? ` · ${detail}` : ""}</p>
      </div>
      {lectureFileUrl(recording.url) && (
        <a href={`/download?file=${encodeURIComponent(recording.url)}`} download={downloadName(recording)} aria-label={`Download ${recording.title}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-primary/25 text-primary hover:bg-primary hover:text-primary-foreground">
          <Download size={16} />
        </a>
      )}
    </article>
  );
}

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

function requestLibrary(full: boolean) {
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

function refreshRecent() {
  recentPromise ??= loadRecent()
    .then((next) => store(fullCache && libraryCache && libraryCache.length > next.length
      ? sortMerge(libraryCache, next)
      : next, false))
    .catch((error: unknown) => { recentPromise = null; throw error; })
    .finally(() => { recentPromise = null; });
  return recentPromise;
}

function refreshFull() {
  fullPromise ??= loadLibrary()
    .then((next) => store(next, true))
    .catch((error: unknown) => { fullPromise = null; throw error; })
    .finally(() => { fullPromise = null; });
  return fullPromise;
}

function sortMerge(current: Recording[], incoming: Recording[]) {
  const map = new Map(current.map((item) => [item.url, item]));
  for (const item of incoming) map.set(item.url, item);
  return sortRecordings([...map.values()]);
}

export function prefetchRecordings() {
  if (typeof window === "undefined") return;
  void requestLibrary(false).catch(() => undefined);
}

const CATEGORY_ORDER = ["Fajr", "Zuhr", "Asr", "Maghrib", "Esha", "Jumuah", "Ramadaan", "Special", "Nikah", "Nikahs"];
const MONTH_ORDER = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function recordingMonth(date: string) {
  const name = date.match(/\d{1,2}\s+([A-Za-z]+)\s+\d{4}/)?.[1]?.toLowerCase();
  return MONTH_ORDER.find((month) => month.toLowerCase() === name) ?? null;
}

function categoryRank(name: string) {
  const index = CATEGORY_ORDER.findIndex((item) => item.toLowerCase() === name.toLowerCase());
  return index === -1 ? CATEGORY_ORDER.length : index;
}

/* 3. Recording list / filters */
export function RecordingList({ limit }: { limit?: number }) {
  const [records, setRecords] = useState<Recording[] | null>(libraryCache);
  const [failed, setFailed] = useState(false);
  const [year, setYear] = useState<string | null>(null);
  const [category, setCategory] = useState("all");
  const [month, setMonth] = useState("latest");

  useEffect(() => {
    let cancelled = false;
    const paint = (next: Recording[]) => { if (!cancelled) setRecords(next); };
    if (libraryCache) paint(libraryCache);
    requestLibrary(Boolean(!limit))
      .then(paint)
      .catch(() => { if (!cancelled && !libraryCache) setFailed(true); });
    return () => { cancelled = true; };
  }, [limit]);

  if (failed) return <p className="rounded-2xl border border-dashed border-border p-8 text-muted-foreground">The recording library could not be loaded. Try again in a moment.</p>;
  if (!records) {
    const rows = limit ?? 6;
    return (
      <div className={`grid gap-3 ${limit ? "" : "min-h-[40vh]"}`} aria-busy="true" aria-label="Loading recordings">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center gap-3 rounded-2xl border-[0.4mm] border-champagne bg-[oklch(0.945_0.006_100)] px-3 py-3 sm:px-4">
            <div className="h-11 w-11 shrink-0 animate-pulse rounded-full bg-primary/10" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-[78%] animate-pulse rounded bg-primary/10" />
              <div className="h-3 w-[46%] animate-pulse rounded bg-primary/10" />
            </div>
            <div className="h-11 w-11 shrink-0 animate-pulse rounded-full bg-primary/10" />
          </div>
        ))}
      </div>
    );
  }
  if (records.length === 0) return <p className="rounded-2xl border border-dashed border-border p-8 text-muted-foreground">No recordings are published in the library right now.</p>;

  if (limit) {
    return (
      <div className="grid gap-3">
        {records.slice(0, limit).map((recording) => <RecordingCard key={recording.id} recording={recording} />)}
      </div>
    );
  }

  const years = [...new Set(records.map((recording) => recording.year).filter((value): value is string => Boolean(value)))];
  const selected = year ?? years[0] ?? "all";
  const shown = selected === "all" ? records : records.filter((recording) => recording.year === selected);
  const categories = [...new Set(shown.map((recording) => recording.category ?? "Recordings"))].sort((a, b) => categoryRank(a) - categoryRank(b) || a.localeCompare(b));
  const selectedCategory = category !== "all" && categories.includes(category) ? category : "all";
  const inCategory = selectedCategory === "all" ? shown : shown.filter((recording) => (recording.category ?? "Recordings") === selectedCategory);
  const months = [...new Set(inCategory.map((recording) => recordingMonth(recording.date)).filter((value): value is string => Boolean(value)))].sort((a, b) => MONTH_ORDER.indexOf(b) - MONTH_ORDER.indexOf(a));
  const selectedMonth = selectedCategory === "all" ? "all" : month === "all" || months.includes(month) ? month : months[0] ?? "all";
  const listed = selectedMonth === "all" ? inCategory : inCategory.filter((recording) => recordingMonth(recording.date) === selectedMonth);
  const visible = selectedCategory === "all" ? categories : [selectedCategory];
  const chip = (on: boolean) => `rounded-full border px-4 py-2 text-sm font-semibold ${on ? "border-primary bg-primary text-primary-foreground" : "border-primary/25 text-primary hover:bg-secondary"}`;
  const chooseYear = (next: string) => { setYear(next); setCategory("all"); setMonth("latest"); };
  const chooseCategory = (next: string) => { setCategory(next); setMonth("latest"); };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {years.map((item) => (
          <button key={item} type="button" onClick={() => chooseYear(item)} className={chip(selected === item)}>{item}</button>
        ))}
        <button type="button" onClick={() => chooseYear("all")} className={`${chip(selected === "all")} hidden lg:inline-block`}>All</button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => chooseCategory("all")} className={`${chip(selectedCategory === "all")} hidden md:inline-block`}>All categories</button>
        {categories.map((item) => (
          <button key={item} type="button" onClick={() => chooseCategory(item)} className={chip(selectedCategory === item)}>{item}</button>
        ))}
      </div>
      {selectedCategory !== "all" && months.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setMonth("all")} className={chip(selectedMonth === "all")}>All months</button>
          {months.map((item) => (
            <button key={item} type="button" onClick={() => setMonth(item)} className={chip(selectedMonth === item)}>{item}</button>
          ))}
        </div>
      )}
      <div className="mt-8 space-y-8">
        {visible.map((name) => (
          <section key={name}>
            <h2 className="font-serif text-2xl">{name}</h2>
            <div className="mt-3 grid gap-3">
              {(selectedCategory === "all" ? shown : listed).filter((recording) => (recording.category ?? "Recordings") === name).map((recording) => (
                <RecordingCard key={recording.id} recording={recording} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

/* 4. Notices */
export function NoticeList() {
  const today = new Date().toISOString().slice(0, 10);
  const current = notices.filter((n) => !n.expires || n.expires >= today);
  if (current.length === 0) return <p className="rounded-2xl bg-surface-2 px-6 py-5 text-muted-foreground">No current notices or programmes.</p>;
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {current.slice(0, 3).map((n, i) => (
        <article key={n.id} className={`rounded-3xl border-[0.5mm] border-champagne p-7 ${i === 0 ? "bg-primary text-primary-foreground shadow-soft" : i === 1 ? "bg-[oklch(0.945_0.006_100)] shadow-soft" : "bg-surface-3"}`}>
          <p className={`eyebrow ${i === 0 ? "!text-champagne" : ""}`}>{n.type} · {n.published}</p>
          <h3 className="mt-4 text-balance text-xl sm:text-2xl">{n.title}</h3>
          <p className="mt-3 text-sm opacity-80">{n.description}</p>
        </article>
      ))}
    </div>
  );
}

/* 5. Quick access */
export function QuickAccess() {
  const items = [
    { label: "Notice Board", icon: Megaphone, to: "/board" as const },
    { label: "Nikah Application", icon: FileText, href: links.nikahForm },
    { label: "I'tikaaf Application", icon: FileText, href: links.itikaafForm },
    { label: "Gallery", icon: Image, to: "/about" as const, hash: "gallery" },
    { label: "Contact & Directions", icon: MapPin, to: "/contact" as const },
    { label: "Audio Library", icon: Headphones, to: "/audio" as const },
  ];
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-3 xl:grid-cols-6">
      {items.map(({ label, icon: Icon, to, href, hash }, index) => {
        const desktopDark = index % 2 === 0;
        // Phone 2-col: Gallery green, I'tikaaf cream. Wider grids keep the checkerboard.
        const mobileDark = label === "Gallery" ? true : label === "I'tikaaf Application" ? false : desktopDark;
        const tone =
          mobileDark === desktopDark
            ? desktopDark
              ? "bg-primary text-primary-foreground hover:bg-accent"
              : "bg-[oklch(0.915_0.017_85)] text-foreground hover:bg-[oklch(0.90_0.02_85)]"
            : mobileDark
              ? "bg-primary text-primary-foreground hover:bg-accent md:bg-[oklch(0.915_0.017_85)] md:text-foreground md:hover:bg-[oklch(0.90_0.02_85)]"
              : "bg-[oklch(0.915_0.017_85)] text-foreground hover:bg-[oklch(0.90_0.02_85)] md:bg-primary md:text-primary-foreground md:hover:bg-accent";
        const iconTone =
          mobileDark === desktopDark
            ? desktopDark
              ? "text-champagne"
              : "text-teal"
            : mobileDark
              ? "text-champagne md:text-teal"
              : "text-teal md:text-champagne";
        const className = `group flex min-w-0 flex-col justify-between gap-8 p-5 transition sm:p-6 ${tone}`;
        const body = (
          <>
            <Icon size={20} className={iconTone} />
            <p className="flex items-end justify-between gap-2 text-sm font-medium leading-snug sm:text-base">{label} <ArrowUpRight size={15} className="shrink-0 opacity-0 transition group-hover:opacity-100" /></p>
          </>
        );
        if (href) return <a key={label} href={href} target="_blank" rel="noreferrer" className={className}>{body}</a>;
        if (hash && to) return <Link key={label} to={to} hash={hash} className={className}>{body}</Link>;
        return <Link key={label} to={to!} className={className}>{body}</Link>;
      })}
    </div>
  );
}
