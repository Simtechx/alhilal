import { Download, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { lectureFileUrl, type Recording } from "@/lib/masjid-data";
import { peekLibraryCache, requestLibrary } from "@/lib/recordings-cache";
import { useAudio } from "./audio-player";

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

/** Recent strip (`limit`) or full filtered library. */
export function RecordingList({ limit }: { limit?: number }) {
  const [records, setRecords] = useState<Recording[] | null>(() => peekLibraryCache());
  const [failed, setFailed] = useState(false);
  const [year, setYear] = useState<string | null>(null);
  const [category, setCategory] = useState("all");
  const [month, setMonth] = useState("latest");

  useEffect(() => {
    let cancelled = false;
    const paint = (next: Recording[]) => {
      if (!cancelled) setRecords(next);
    };
    const cached = peekLibraryCache();
    if (cached) paint(cached);
    requestLibrary(Boolean(!limit))
      .then(paint)
      .catch(() => {
        if (!cancelled && !peekLibraryCache()) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [limit]);

  if (failed) {
    return <p className="rounded-2xl border border-dashed border-border p-8 text-muted-foreground">The recording library could not be loaded. Try again in a moment.</p>;
  }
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
  if (records.length === 0) {
    return <p className="rounded-2xl border border-dashed border-border p-8 text-muted-foreground">No recordings are published in the library right now.</p>;
  }

  if (limit) {
    return (
      <div className="grid gap-3">
        {records.slice(0, limit).map((recording) => (
          <RecordingCard key={recording.id} recording={recording} />
        ))}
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
  const chooseYear = (next: string) => {
    setYear(next);
    setCategory("all");
    setMonth("latest");
  };
  const chooseCategory = (next: string) => {
    setCategory(next);
    setMonth("latest");
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {years.map((item) => (
          <button key={item} type="button" onClick={() => chooseYear(item)} className={chip(selected === item)}>
            {item}
          </button>
        ))}
        <button type="button" onClick={() => chooseYear("all")} className={`${chip(selected === "all")} hidden lg:inline-block`}>
          All
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => chooseCategory("all")} className={`${chip(selectedCategory === "all")} hidden md:inline-block`}>
          All categories
        </button>
        {categories.map((item) => (
          <button key={item} type="button" onClick={() => chooseCategory(item)} className={chip(selectedCategory === item)}>
            {item}
          </button>
        ))}
      </div>
      {selectedCategory !== "all" && months.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setMonth("all")} className={chip(selectedMonth === "all")}>
            All months
          </button>
          {months.map((item) => (
            <button key={item} type="button" onClick={() => setMonth(item)} className={chip(selectedMonth === item)}>
              {item}
            </button>
          ))}
        </div>
      )}
      <div className="mt-8 space-y-8">
        {visible.map((name) => (
          <section key={name}>
            <h2 className="font-serif text-2xl">{name}</h2>
            <div className="mt-3 grid gap-3">
              {(selectedCategory === "all" ? shown : listed)
                .filter((recording) => (recording.category ?? "Recordings") === name)
                .map((recording) => (
                  <RecordingCard key={recording.id} recording={recording} />
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
