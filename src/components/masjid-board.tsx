import { useEffect, useState } from "react";
import { jumuah, nextJamaat, notices, prayersFor, timetable, TZ } from "@/lib/masjid-data";
import { useNow } from "./salaah";
import { Wordmark } from "./site-shell";

const tileLabel: Record<string, string> = { Maghrib: "Maghrib / Iftaar" };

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
        <p className="tnum shrink-0 text-right font-serif text-3xl leading-none text-primary sm:text-5xl lg:text-6xl">{clock}</p>
      </header>

      {notice && (
        <div className="rounded-3xl bg-primary px-5 py-4 text-primary-foreground sm:px-8 sm:py-5">
          <p className="eyebrow !text-champagne">{notice.type}</p>
          <p className="mt-2 text-balance font-serif text-xl leading-snug sm:text-2xl lg:text-4xl">{notice.description}</p>
        </div>
      )}

      <div className="grid flex-1 grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
        {prayers.map((prayer, i) => {
          const active = i === next;
          return (
            <section key={prayer.name} className={`flex min-w-0 flex-col justify-between rounded-[1.75rem] border p-4 sm:p-5 md:p-7 ${active ? "border-transparent bg-primary text-primary-foreground" : i % 2 === 0 ? "border-transparent bg-surface" : "border-transparent bg-surface-2"}`}>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <p className={`eyebrow ${active ? "!text-champagne" : ""}`}>{tileLabel[prayer.name] ?? prayer.name}</p>
                {active && <span className="rounded-full bg-champagne/20 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider text-champagne">Next</span>}
              </div>
              <p className="tnum mt-4 font-serif text-3xl sm:text-5xl lg:text-7xl">{prayer.jamaat}</p>
            </section>
          );
        })}
        <section className="flex min-w-0 flex-col justify-between rounded-[1.75rem] border border-transparent bg-surface-3 p-4 sm:p-5 md:p-7">
          <p className="eyebrow">Jumuah by</p>
          <p className="mt-4 font-serif text-3xl leading-tight text-primary sm:text-4xl lg:text-5xl">{jumuah.speaker ?? "To be confirmed"}</p>
        </section>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {bottom.map((item) => (
          <p key={item.label} className="rounded-2xl bg-surface-2 px-4 py-3">
            <span className="eyebrow block">{item.label}</span>
            <span className="tnum mt-1 block font-serif text-2xl text-foreground sm:text-3xl lg:text-4xl">{item.time}</span>
          </p>
        ))}
      </div>

      <div className="overflow-hidden rounded-full bg-primary text-primary-foreground">
        <p className="board-ticker w-max whitespace-nowrap py-3 text-sm font-semibold tracking-wide">
          <span className="inline-block px-8">{tickerText}</span>
          <span className="inline-block px-8" aria-hidden="true">{tickerText}</span>
        </p>
      </div>
    </div>
  );
}
