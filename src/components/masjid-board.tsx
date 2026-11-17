import { useEffect, useState } from "react";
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
      <p className="font-serif text-sm leading-tight text-primary sm:text-base md:text-lg lg:text-2xl">{english || "\u00a0"}</p>
      <p className="mt-1 font-serif text-sm leading-tight text-primary/80 sm:text-base md:text-lg lg:mt-1.5 lg:text-xl">{islamic || "\u00a0"}</p>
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
    <section className={`flex min-h-[8.5rem] min-w-0 flex-col items-center justify-center gap-2.5 rounded-[1.5rem] p-3.5 text-center sm:min-h-[10.5rem] sm:gap-4 sm:rounded-[1.75rem] sm:p-5 md:p-7 ${dark ? rim.dark : rim.light} ${fill}`}>
      <div className="flex flex-wrap items-center justify-center gap-1">
        <p className={`eyebrow text-[0.7rem] tracking-[0.14em] sm:text-base lg:text-2xl ${active && !jumuahTone ? "!text-champagne" : ""}`}>
          {tileLabel[name] ?? name}
        </p>
        {active && <NextBadge />}
      </div>
      <p className="tnum font-serif text-[2rem] leading-none sm:text-5xl lg:text-7xl">{jamaat}</p>
    </section>
  );
}

function DayMarkTile({ label, time, active }: { label: string; time: string; active: boolean }) {
  return (
    <p
      className={`flex min-h-[5.25rem] flex-col items-center justify-center rounded-2xl border-[0.35mm] px-3 py-2.5 text-center sm:min-h-0 sm:px-4 sm:py-3 ${
        active ? `${tone.stone} border-primary text-white` : `border-champagne ${tone.surface}`
      }`}
    >
      <span className="flex flex-wrap items-center justify-center gap-1">
        <span className={`eyebrow text-[0.65rem] sm:text-xs ${active ? "!text-white" : ""}`}>{label}</span>
        {active && <NextBadge onDark />}
      </span>
      <span className={`tnum mt-1 block font-serif text-xl leading-none sm:text-3xl lg:text-4xl ${active ? "text-white" : "text-foreground"}`}>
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
    <div className="flex min-h-screen flex-col gap-3 bg-transparent p-3 sm:gap-4 sm:p-4 md:p-6 xl:h-dvh xl:overflow-hidden">
      <header className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-4 lg:gap-x-6">
        <Wordmark />
        <BoardDates english={english} islamic={islamic} className="hidden sm:block" />
        <p className={`tnum min-w-[8ch] shrink-0 justify-self-end rounded-full border-[0.35mm] border-champagne ${tone.grey} px-4 py-2 text-center font-serif text-2xl leading-none text-primary sm:px-6 sm:text-5xl lg:text-6xl`}>
          {clock}
        </p>
        <BoardDates english={english} islamic={islamic} className="col-span-2 sm:hidden" />
      </header>

      {notice && (
        <div className={`rounded-3xl bg-primary px-5 py-4 text-center text-primary-foreground sm:px-8 sm:py-5 ${rim.dark}`}>
          <p className="eyebrow !text-champagne">{notice.type}</p>
          <p className="mt-2 text-balance font-serif text-xl leading-snug sm:text-2xl lg:text-4xl">{notice.description}</p>
        </div>
      )}

      <div className="grid flex-1 grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3 lg:auto-rows-fr">
        {prayers.map((prayer, i) => (
          <PrayerTile key={prayer.name} name={prayer.name} jamaat={prayer.jamaat} active={i === next} />
        ))}
        <section className={`flex min-h-[8.5rem] min-w-0 flex-col items-center justify-center gap-2 rounded-[1.5rem] border-[0.35mm] border-champagne p-3.5 text-center sm:min-h-[10.5rem] sm:gap-4 sm:rounded-[1.75rem] sm:p-5 md:p-7 ${tone.olive}`}>
          <p className="eyebrow text-[0.7rem] sm:text-base">Jumuah by</p>
          <p className="text-balance font-serif text-xl leading-snug text-primary sm:text-4xl lg:text-5xl">{jumuah.speaker ?? "To be confirmed"}</p>
        </section>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {marks.map((item) => (
          <DayMarkTile key={item.label} label={item.label} time={item.time} active={item.label === nextMark} />
        ))}
      </div>

      <div className={`overflow-hidden rounded-full border-[0.4mm] border-champagne ${tone.grey} text-primary shadow-soft`}>
        <p className="board-ticker w-max whitespace-nowrap py-3.5 text-sm font-medium tracking-[0.14em]">
          <span className="inline-block px-8">{tickerText}</span>
          <span className="inline-block px-8" aria-hidden="true">
            {tickerText}
          </span>
        </p>
      </div>
    </div>
  );
}
