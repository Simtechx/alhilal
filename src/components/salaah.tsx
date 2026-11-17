import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useResolvedTimetable } from "@/hooks/use-resolved-timetable";
import { durbanNow, formatCountdown, nextJamaat } from "@/lib/masjid-data";

/* 1. Live clock (Durban minutes) */
export function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(durbanNow());
    const t = setInterval(() => setNow(durbanNow()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/* 2. Next Jamaat pill (hero) */
export function NextJamaatPill() {
  const now = useNow();
  const { prayers, resolved } = useResolvedTimetable();
  const n = now === null ? null : nextJamaat(prayers, now);
  return (
    <div className="rounded-2xl border-[0.5mm] border-champagne bg-background/90 px-5 py-4 shadow-soft backdrop-blur-md">
      <p className="eyebrow !text-[0.62rem]">Next Jamaat</p>
      <p className="mt-1 min-h-[2rem] font-serif text-2xl text-primary">{n ? <>{n.prayer.name} <span className="tnum">· {n.prayer.jamaat}</span></> : "\u00a0"}</p>
      {resolved.verified ? (
        <p className="tnum mt-1 min-h-5 text-sm text-muted-foreground">{n ? `in ${formatCountdown(n.minutesLeft)}` : "\u00a0"}</p>
      ) : (
        <Link to="/salaah" className="mt-1 block min-h-5 text-xs text-muted-foreground underline-offset-4 hover:underline">View timetable →</Link>
      )}
    </div>
  );
}

/* 3. Salaah grid + secondary times + notes */
export function SalaahGrid() {
  const now = useNow();
  const { prayers, resolved, fridayEshaActive } = useResolvedTimetable();
  const next = now === null ? -1 : nextJamaat(prayers, now).index;
  const sehri = resolved.secondary.find((item) => item.label === "Sehri ends");
  return (
    <div>
      {fridayEshaActive && (
        <p className="glass mb-4 rounded-full px-4 py-3 text-center text-sm text-primary shadow-soft">
          Today is Friday — Esha shows as <span className="font-semibold">Esha Friday</span> (30 mins after the normal Esha time).
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        {sehri && (
          <div className="min-w-0 rounded-2xl border-[0.5mm] border-champagne bg-surface-2 p-4 shadow-soft md:hidden sm:p-6">
            <p className="eyebrow">Sehri ends</p>
            <p className="tnum mt-4 font-serif text-3xl sm:mt-6 sm:text-5xl">{sehri.time}</p>
          </div>
        )}
        {prayers.map((p, i) => {
          const active = i === next;
          return (
            <div key={p.name} className={`min-w-0 rounded-2xl border-[0.5mm] border-champagne p-4 transition-colors sm:p-6 ${active ? "bg-primary text-primary-foreground shadow-soft" : i % 2 === 0 ? "bg-[oklch(0.945_0.006_100)] shadow-soft" : "bg-surface-3"}`}>
              <div className="flex min-h-5 flex-wrap items-center justify-between gap-1">
                <p className={`eyebrow ${active ? "!text-champagne" : ""}`}>{p.name}</p>
                <span className={`rounded-full bg-champagne/20 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider text-champagne ${active ? "" : "invisible"}`}>Next</span>
              </div>
              <p className="tnum mt-4 font-serif text-3xl sm:mt-6 sm:text-5xl">{p.jamaat}</p>
              {p.azaan && <p className={`tnum mt-2 text-sm ${active ? "opacity-70" : "text-muted-foreground"}`}>Azaan {p.azaan}</p>}
            </div>
          );
        })}
      </div>
      <div className="mt-6 rounded-2xl border-[0.5mm] border-champagne bg-primary px-4 py-4 text-sm text-primary-foreground sm:px-5">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 md:flex md:flex-wrap md:gap-x-8 md:gap-y-3">
          {resolved.secondary.map((s) => (
            <p key={s.label} className={`min-w-0 items-baseline justify-between gap-2 md:justify-start ${s.label === "Sehri ends" ? "hidden md:flex" : "flex"}`}>
              <span className="opacity-75">{s.label}</span>
              <span className="tnum shrink-0 font-semibold text-champagne md:ml-1">{s.time}</span>
            </p>
          ))}
        </div>
      </div>
      {(resolved.notes.length > 0 || resolved.verified) && (
        <div className="mt-4 rounded-2xl border-[0.35mm] border-champagne bg-[oklch(0.945_0.006_100)] px-4 py-4 sm:mt-5 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
          {resolved.notes.length > 0 && (
            <ul className="space-y-2.5 text-center text-sm leading-snug text-muted-foreground sm:space-y-1 sm:text-left sm:leading-relaxed">
              {resolved.notes.map((note) => (
                <li key={note} className="text-pretty sm:flex sm:gap-2.5">
                  <span className="mr-1.5 inline-block h-1 w-1 shrink-0 rounded-full bg-champagne align-middle sm:mr-0 sm:mt-[0.55rem]" aria-hidden />
                  {note}
                </li>
              ))}
            </ul>
          )}
          <p className={`text-xs leading-relaxed text-muted-foreground ${resolved.notes.length > 0 ? "mt-3 border-t border-border/70 pt-3 text-center sm:mt-4 sm:border-0 sm:pt-0 sm:text-left" : ""}`}>
            {resolved.verified
              ? `Times as published by the masjid · ${resolved.effectiveDate}`
              : "Sample times shown — awaiting confirmation from the masjid. Please verify with the notice board."}
          </p>
        </div>
      )}
    </div>
  );
}
