import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { durbanNow, formatCountdown, nextJamaat, timetable } from "@/lib/masjid-data";

export function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(durbanNow()); const t = setInterval(() => setNow(durbanNow()), 1000); return () => clearInterval(t); }, []);
  return now;
}

export function NextJamaatPill() {
  const now = useNow();
  if (now === null) return null;
  const n = nextJamaat(timetable.prayers, now);
  return (
    <div className="glass rounded-2xl px-5 py-4 shadow-xl">
      <p className="eyebrow !text-[0.62rem]">Next Jamaat</p>
      <p className="mt-1 font-serif text-2xl text-primary">{n.prayer.name} <span className="tnum">· {n.prayer.jamaat}</span></p>
      {timetable.verified ? (
        <p className="tnum mt-1 text-sm text-muted-foreground">in {formatCountdown(n.minutesLeft)}</p>
      ) : (
        <Link to="/salaah" className="mt-1 block text-xs text-muted-foreground underline-offset-4 hover:underline">View timetable →</Link>
      )}
    </div>
  );
}

export function SalaahGrid() {
  const now = useNow();
  const next = now === null ? -1 : nextJamaat(timetable.prayers, now).index;
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {timetable.prayers.map((p, i) => {
          const active = i === next;
          return (
            <div key={p.name} className={`rounded-2xl border p-6 transition-colors ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"} ${i === 4 ? "col-span-2 sm:col-span-1" : ""}`}>
              <div className="flex items-center justify-between">
                <p className={`eyebrow ${active ? "!text-champagne" : ""}`}>{p.name}</p>
                {active && <span className="rounded-full bg-champagne/20 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider text-champagne">Next</span>}
              </div>
              <p className="tnum mt-6 font-serif text-5xl">{p.jamaat}</p>
              {p.azaan && <p className={`tnum mt-2 text-sm ${active ? "opacity-70" : "text-muted-foreground"}`}>Azaan {p.azaan}</p>}
            </div>
          );
        })}
      </div>
      <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-5 text-sm">
        {timetable.secondary.map((s) => (
          <p key={s.label} className="text-muted-foreground">{s.label} <span className="tnum ml-1 font-semibold text-foreground">{s.time}</span></p>
        ))}
      </div>
      {!timetable.verified && (
        <p className="mt-4 text-xs text-muted-foreground">Sample times shown — awaiting confirmation from the masjid. Please verify with the notice board.</p>
      )}
    </div>
  );
}
