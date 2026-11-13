import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { durbanNow, formatCountdown, nextJamaat, prayersFor, timetable } from "@/lib/masjid-data";

export function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(durbanNow()); const t = setInterval(() => setNow(durbanNow()), 1000); return () => clearInterval(t); }, []);
  return now;
}

export function NextJamaatPill() {
  const now = useNow();
  const n = now === null ? null : nextJamaat(prayersFor(), now);
  return (
    <div className="glass rounded-2xl px-5 py-4 shadow-xl" style={{ border: "0.5mm solid var(--champagne)" }}>
      <p className="eyebrow !text-[0.62rem]">Next Jamaat</p>
      <p className="mt-1 font-serif text-2xl text-primary">{n ? <>{n.prayer.name} <span className="tnum">· {n.prayer.jamaat}</span></> : "\u00a0"}</p>
      {timetable.verified ? (
        <p className="tnum mt-1 text-sm text-muted-foreground">{n ? `in ${formatCountdown(n.minutesLeft)}` : "\u00a0"}</p>
      ) : (
        <Link to="/salaah" className="mt-1 block text-xs text-muted-foreground underline-offset-4 hover:underline">View timetable →</Link>
      )}
    </div>
  );
}

export function SalaahGrid() {
  const now = useNow();
  const prayers = prayersFor();
  const next = now === null ? -1 : nextJamaat(prayers, now).index;
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        {prayers.map((p, i) => {
          const active = i === next;
          return (
            <div key={p.name} className={`min-w-0 rounded-2xl border-[0.5mm] border-champagne p-4 transition-colors sm:p-6 ${active ? "bg-primary text-primary-foreground shadow-soft" : i % 2 === 0 ? "bg-[oklch(0.945_0.006_100)] shadow-soft" : "bg-surface-3"} ${i === 4 ? "col-span-2 md:col-span-1" : ""}`}>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <p className={`eyebrow ${active ? "!text-champagne" : ""}`}>{p.name}</p>
                {active && <span className="rounded-full bg-champagne/20 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider text-champagne">Next</span>}
              </div>
              <p className="tnum mt-4 font-serif text-3xl sm:mt-6 sm:text-5xl">{p.jamaat}</p>
              {p.azaan && <p className={`tnum mt-2 text-sm ${active ? "opacity-70" : "text-muted-foreground"}`}>Azaan {p.azaan}</p>}
            </div>
          );
        })}
      </div>
      <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 rounded-2xl border-[0.5mm] border-champagne bg-primary px-5 py-4 text-sm text-primary-foreground">
        {timetable.secondary.map((s) => (
          <p key={s.label}><span className="opacity-75">{s.label}</span> <span className="tnum ml-1 font-semibold text-champagne">{s.time}</span></p>
        ))}
      </div>
      {timetable.notes.length > 0 && (
        <ul className="mt-4 space-y-1 text-sm text-muted-foreground">
          {timetable.notes.map((note) => <li key={note}>{note}</li>)}
        </ul>
      )}
      <p className="mt-4 text-xs text-muted-foreground">
        {timetable.verified
          ? `Times as published by the masjid · ${timetable.effectiveDate}`
          : "Sample times shown — awaiting confirmation from the masjid. Please verify with the notice board."}
      </p>
    </div>
  );
}
