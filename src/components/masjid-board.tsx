import { useEffect, useState } from "react";
import { BoardScaleStage } from "@/components/board-scale-stage";
import { useResolvedTimetable } from "@/hooks/use-resolved-timetable";
import { jumuah, nextJamaat, notices, TZ } from "@/lib/masjid-data";
import { useNow } from "./salaah";
import { Wordmark } from "./site-shell";


/* 1. Board tokens */
const tileLabel: Record<string, string> = { Maghrib: "Maghrib / Iftaar" };
const dayMarks = ["Sehri ends", "Sunrise", "Ishraaq", "Zawaal"] as const;
const tone = {
  olive: "bg-[oklch(0.80_0.022_155)]",
  stone: "bg-[oklch(0.52_0.018_85)]",
  grey: "bg-[oklch(0.945_0.006_100)]",
  /** Soft champagne-apricot for Maghrib / Iftaar. */
  dusk: "bg-[oklch(0.92_0.025_55)]",
  surface: "bg-surface-2",
  active: "bg-primary text-primary-foreground",
} as const;
/** Light tiles keep a hairline; dark emerald tiles need a brighter champagne rim for contrast. */
const rim = {
  light: "border-[0.35mm] border-champagne",
  dark: "border-[0.75mm] border-[oklch(0.84_0.055_80)]",
} as const;

/* 2. Helpers */
const toMin = (t: string) => {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return h * 60 + m;
};

function formatInTz(date: Date, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, ...options }).format(date);
}

function NextBadge({ onDark }: { onDark?: boolean }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider ${
        onDark ? "bg-white/20 text-white" : "bg-champagne/20 text-champagne"
      }`}
    >
      Next
    </span>
  );
}

/* 3. Hooks */
function useClock() {
  const [clock, setClock] = useState("");
  useEffect(() => {
    const tick = () =>
      setClock(formatInTz(new Date(), { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return clock;
}

function useBoardDates() {
  const [english, setEnglish] = useState("");
  const [islamic, setIslamic] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setEnglish(formatInTz(now, { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
      setIslamic(
        new Intl.DateTimeFormat("en-GB-u-ca-islamic-umalqura", {
          timeZone: TZ,
          day: "numeric",
          month: "long",
          year: "numeric",
        })
          .formatToParts(now)
          .filter((part) => part.type !== "era")
          .map((part) => part.value)
          .join("")
          .trim(),
      );
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  return { english, islamic };
}

function useRotatingNotice(items: { id: string; type: string; description: string }[]) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    setIndex(0);
  }, [items.map((item) => item.id).join("|")]);
  useEffect(() => {
    if (items.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), 9000);
    return () => clearInterval(id);
  }, [items.length, items.map((item) => item.id).join("|")]);
  return items[index] ?? null;
}

/* 4. Pieces */
function BoardDates({ english, islamic, className = "" }: { english: string; islamic: string; className?: string }) {
  return (
    <div className={`min-w-0 text-center ${className}`}>
      <p className="font-serif text-2xl leading-tight text-primary">{english || "\u00a0"}</p>
      <p className="mt-1.5 font-serif text-xl leading-tight text-primary/80">{islamic || "\u00a0"}</p>
    </div>
  );
}

function PrayerTile({
  name,
  jamaat,
  active,
}: {
  name: string;
  jamaat: string;
  active: boolean;
}) {
  const jumuahTone = name === "Khutbah";
  const grey = name === "Fajr" || name === "Asr" || name === "Esha" || name === "Esha Friday";
  const surface = name === "Zuhr";
  const dusk = name === "Maghrib";
  const dark = active && !jumuahTone;
  const fill = dark
    ? tone.active
    : jumuahTone
      ? tone.olive
      : grey
        ? tone.grey
        : surface
          ? tone.surface
          : dusk
            ? tone.dusk
            : tone.surface;
  return (
    <section className={`flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center gap-3 rounded-[1.75rem] p-6 text-center ${dark ? rim.dark : rim.light} ${fill}`}>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <p className={`eyebrow text-2xl tracking-[0.14em] ${active && !jumuahTone ? "!text-champagne" : ""}`}>
          {tileLabel[name] ?? name}
        </p>
        {active && <NextBadge />}
      </div>
      <p className="tnum font-serif text-7xl leading-none">{jamaat}</p>
    </section>
  );
}

function DayMarkTile({ label, time, active }: { label: string; time: string; active: boolean }) {
  return (
    <p
      className={`flex min-h-0 flex-1 flex-col items-center justify-center rounded-2xl border-[0.35mm] px-4 py-4 text-center ${
        active ? `${tone.stone} border-primary text-white` : `border-champagne ${tone.surface}`
      }`}
    >
      <span className="flex flex-wrap items-center justify-center gap-2">
        <span className={`eyebrow text-sm ${active ? "!text-white" : ""}`}>{label}</span>
        {active && <NextBadge onDark />}
      </span>
      <span className={`tnum mt-2 block font-serif text-4xl leading-none ${active ? "text-white" : "text-foreground"}`}>
        {time}
      </span>
    </p>
  );
}

/* 5. Screen */
export function MasjidBoard() {
  const clock = useClock();
  const { english, islamic } = useBoardDates();
  const now = useNow();
  const { resolved, prayers, notices: scheduleMsgs, fridayEshaActive } = useResolvedTimetable();
  const fridayEshaNotice = fridayEshaActive
    ? [{ id: "friday-esha", type: "Friday Esha", description: "Friday Esha only: 30 Mins after normal Esha time", published: "Friday" }]
    : [];
  const boardNotices = [...fridayEshaNotice, ...scheduleMsgs, ...(scheduleMsgs.length || fridayEshaActive ? [] : notices)];
  const notice = useRotatingNotice(boardNotices);
  const next = now === null ? -1 : nextJamaat(prayers, now).index;

  const marks = dayMarks.flatMap((label) => {
    const row = resolved.secondary.find((item) => item.label === label);
    return row ? [row] : [];
  });
  const nextMark =
    now === null
      ? ""
      : (marks.find((item) => toMin(item.time) > now) ?? marks.find((item) => item.label === "Sehri ends"))?.label ?? "";

  const sunset = resolved.secondary.find((item) => item.label === "Sunset");
  const tickerText = [
    ...prayers.filter((prayer) => prayer.azaan).map((prayer) => `${prayer.name} Azaan ${prayer.azaan}`),
    sunset ? `Sunset ${sunset.time}` : "",
    `Maghrib / Iftar ${prayers.find((p) => p.name === "Maghrib")?.jamaat ?? ""}`,
    ...resolved.notes,
  ]
    .filter(Boolean)
    .join("      ·      ");

  return (
    <div className="h-dvh w-full overflow-hidden bg-transparent">
      <BoardScaleStage>
        <div className="flex h-full min-h-0 flex-col gap-4 bg-transparent p-7">
          <header className="grid shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-6">
            <Wordmark />
            <BoardDates english={english} islamic={islamic} />
            <p className={`tnum min-w-[8ch] shrink-0 justify-self-end rounded-full border-[0.35mm] border-champagne ${tone.grey} px-7 py-3 text-center font-serif text-6xl leading-none text-primary`}>
              {clock}
            </p>
          </header>

          {notice && (
            <div className={`shrink-0 rounded-3xl bg-primary px-8 py-5 text-center text-primary-foreground ${rim.dark}`}>
              <p className="eyebrow !text-champagne">{notice.type}</p>
              <p className="mt-2 text-balance font-serif text-4xl leading-snug">{notice.description}</p>
            </div>
          )}

          <div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-3 gap-4">
            {prayers.map((prayer, i) => (
              <PrayerTile key={prayer.name} name={prayer.name} jamaat={prayer.jamaat} active={i === next} />
            ))}
            <section className={`flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center gap-3 rounded-[1.75rem] border-[0.35mm] border-champagne p-6 text-center ${tone.olive}`}>
              <p className="eyebrow text-2xl">Jumuah by</p>
              <p className="text-balance font-serif text-5xl leading-snug text-primary">{jumuah.speaker ?? "To be confirmed"}</p>
            </section>
          </div>

          <div className="grid shrink-0 grid-cols-4 gap-4">
            {marks.map((item) => (
              <DayMarkTile key={item.label} label={item.label} time={item.time} active={item.label === nextMark} />
            ))}
          </div>

          <div className={`shrink-0 overflow-hidden rounded-full border-[0.4mm] border-champagne ${tone.grey} text-primary shadow-soft`}>
            <p className="board-ticker w-max whitespace-nowrap py-4 text-lg font-medium tracking-[0.14em]">
              <span className="inline-block px-8">{tickerText}</span>
              <span className="inline-block px-8" aria-hidden="true">
                {tickerText}
              </span>
            </p>
          </div>
        </div>
      </BoardScaleStage>
    </div>
  );
}
