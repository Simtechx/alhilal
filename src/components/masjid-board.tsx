import { useEffect, useState } from "react";
import { jumuah, nextJamaat, notices, prayersFor, timetable, TZ } from "@/lib/masjid-data";
import { useNow } from "./salaah";
import { Wordmark } from "./site-shell";

const tileLabel: Record<string, string> = { Maghrib: "Maghrib / Iftaar" };
const stoneGreen = "bg-[oklch(0.87_0.028_165)]";
const stoneGrey = "bg-[oklch(0.86_0.012_85)]";
const dayMarks = ["Sunrise", "Ishraaq", "Zawaal"];

const toMin = (t: string) => {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return h * 60 + m;
};

function useClock() {
  const [clock, setClock] = useState("");
  useEffect(() => {
    const tick = () => setClock(new Intl.DateTimeFormat("en-GB", {
      timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    }).format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return clock;
}

function useRotatingNotice() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (notices.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % notices.length), 9000);
    return () => clearInterval(id);
  }, []);
  return notices[index] ?? null;
}

export function MasjidBoard() {
  const clock = useClock();
  const now = useNow();
  const notice = useRotatingNotice();
  const prayers = prayersFor();
  const next = now === null ? -1 : nextJamaat(prayers, now).index;
  const bottom = ["Sehri ends", "Sunrise", "Ishraaq", "Zawaal"].flatMap((label) => {
    const row = timetable.secondary.find((item) => item.label === label);
    return row ? [row] : [];
  });
  const nextMark = now === null
    ? ""
    : (bottom.find((item) => dayMarks.includes(item.label) && toMin(item.time) > now) ?? bottom.find((item) => item.label === "Sunrise"))?.label ?? "";
  const sunset = timetable.secondary.find((item) => item.label === "Sunset");
  const ticker = [
    ...timetable.prayers.filter((prayer) => prayer.azaan).map((prayer) => `${prayer.name} Azaan ${prayer.azaan}`),
    sunset ? `Sunset ${sunset.time}` : "",
    ...timetable.notes,
  ].filter(Boolean);
  const tickerText = ticker.join("      ·      ");

  return (
    <div className="flex min-h-screen flex-col gap-3 bg-background p-3 sm:gap-4 sm:p-4 md:p-6 xl:h-dvh xl:overflow-hidden">
      <header className="flex items-center justify-between gap-3">
        <Wordmark />
        <p className="tnum min-w-[8ch] shrink-0 rounded-full border-[0.35mm] border-champagne bg-[oklch(0.945_0.006_100)] px-5 py-2 text-center font-serif text-3xl leading-none text-primary sm:px-6 sm:text-5xl lg:text-6xl">{clock}</p>
      </header>

      {notice && (
        <div className="rounded-3xl border-[0.35mm] border-champagne bg-primary px-5 py-4 text-center text-primary-foreground sm:px-8 sm:py-5">
          <p className="eyebrow !text-champagne">{notice.type}</p>
          <p className="mt-2 text-balance font-serif text-xl leading-snug sm:text-2xl lg:text-4xl">{notice.description}</p>
        </div>
      )}

      <div className="grid flex-1 grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
        {prayers.map((prayer, i) => {
          const active = i === next;
          const jumuahTone = prayer.name === "Khutbah";
          const grey = prayer.name === "Fajr" || prayer.name === "Zuhr" || prayer.name === "Esha";
          return (
            <section key={prayer.name} className={`flex min-w-0 flex-col items-center justify-between rounded-[1.75rem] border-[0.35mm] border-champagne p-4 text-center sm:p-5 md:p-7 ${active && !jumuahTone ? "bg-primary text-primary-foreground" : jumuahTone ? stoneGreen : grey ? "bg-[oklch(0.945_0.006_100)]" : "bg-surface-2"}`}>
              <div className="flex flex-wrap items-center justify-center gap-1">
                <p className={`eyebrow ${active && !jumuahTone ? "!text-champagne" : ""}`}>{tileLabel[prayer.name] ?? prayer.name}</p>
                {active && <span className="rounded-full bg-champagne/20 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider text-champagne">Next</span>}
              </div>
              <p className={`tnum mt-4 font-serif text-3xl sm:text-5xl ${grey || jumuahTone ? "lg:text-8xl xl:text-9xl" : "lg:text-7xl"}`}>{prayer.jamaat}</p>
            </section>
          );
        })}
        <section className={`flex min-w-0 flex-col items-center justify-between rounded-[1.75rem] border-[0.35mm] border-champagne p-4 text-center sm:p-5 md:p-7 ${stoneGreen}`}>
          <p className="eyebrow">Jumuah by</p>
          <p className="mt-4 font-serif text-3xl leading-tight text-primary sm:text-4xl lg:text-5xl">{jumuah.speaker ?? "To be confirmed"}</p>
        </section>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {bottom.map((item) => (
          <p key={item.label} className={`rounded-2xl border-[0.35mm] border-champagne px-4 py-3 text-center ${item.label === nextMark ? stoneGrey : "bg-surface-2"}`}>
            <span className="eyebrow block">{item.label}</span>
            <span className="tnum mt-1 block font-serif text-2xl text-foreground sm:text-3xl lg:text-4xl">{item.time}</span>
          </p>
        ))}
      </div>

      <div className="overflow-hidden rounded-full border-[0.4mm] border-champagne bg-[oklch(0.945_0.006_100)] text-primary shadow-soft">
        <p className="board-ticker w-max whitespace-nowrap py-3.5 text-sm font-medium tracking-[0.14em]">
          <span className="inline-block px-8">{tickerText}</span>
          <span className="inline-block px-8" aria-hidden="true">{tickerText}</span>
        </p>
      </div>
    </div>
  );
}
