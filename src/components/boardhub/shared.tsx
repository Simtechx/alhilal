import type { CountdownState, JamaatSlot, SolarSlot } from "@/lib/boardhub";
import { formatHms } from "@/lib/boardhub";
import { CloudSun, Moon, Sunrise, Sunset, Timer, Utensils } from "lucide-react";

const solarIcon = {
  subha: Moon,
  sehri: Utensils,
  sunrise: Sunrise,
  zawaal: CloudSun,
  sunset: Sunset,
  iftar: Utensils,
} as const;

export function CountdownPanel({
  countdown,
  className = "",
  tone = "light",
}: {
  countdown: CountdownState;
  className?: string;
  tone?: "light" | "dark" | "gold";
}) {
  const dark = tone === "dark";
  const gold = tone === "gold";
  const label = countdown.kind === "now" ? "Jamaat Now" : countdown.tomorrow ? "Tomorrow" : "Approaching";
  const clock = countdown.kind === "now" ? formatHms(countdown.remainSec) : formatHms(countdown.totalSec);
  const caption = countdown.kind === "now" ? "Holding this Jamaat" : "Time until Jamaat";

  return (
    <div className={`flex min-h-0 flex-col justify-center text-center ${className}`}>
      <p className={`text-[0.7rem] font-semibold uppercase tracking-[0.28em] sm:text-xs ${gold || dark ? "text-[oklch(0.84_0.055_80)]" : "text-champagne"}`}>
        {label}
      </p>
      <p className={`mt-2 font-serif leading-none tracking-tight ${dark || gold ? "text-white" : "text-primary"} text-[clamp(2.4rem,6vw,5.5rem)]`}>
        {countdown.name}
      </p>
      <p className={`tnum mt-2 font-serif text-[clamp(1.6rem,3.5vw,3rem)] leading-none ${dark || gold ? "text-white/90" : "text-primary/85"}`}>
        {countdown.time}
      </p>
      <p className={`tnum mt-4 font-serif tabular-nums leading-none tracking-wide ${gold ? "text-[oklch(0.88_0.08_85)]" : dark ? "text-white" : "text-primary"} text-[clamp(2rem,7vw,5rem)]`}>
        {clock}
      </p>
      <p className={`mt-2 text-[0.7rem] font-medium uppercase tracking-[0.2em] ${dark || gold ? "text-white/55" : "text-muted-foreground"}`}>
        {caption}
      </p>
    </div>
  );
}

export function JamaatTiles({
  jamaat,
  activeName,
  variant = "cream",
}: {
  jamaat: JamaatSlot[];
  activeName: string;
  variant?: "cream" | "led" | "olive";
}) {
  return (
    <div className="grid min-h-0 grid-cols-4 gap-2 sm:gap-3">
      {jamaat.map((slot) => {
        const active = slot.name === activeName;
        const base =
          variant === "led"
            ? active
              ? "bg-[oklch(0.84_0.055_80)] text-[oklch(0.22_0.045_175)]"
              : "bg-[oklch(0.28_0.01_145)] text-white"
            : variant === "olive"
              ? active
                ? "bg-primary text-primary-foreground"
                : "bg-[oklch(0.90_0.02_145)] text-primary"
              : active
                ? "bg-primary text-primary-foreground"
                : "bg-[oklch(0.945_0.006_100)] text-primary";
        return (
          <div key={slot.id} className={`flex min-h-0 flex-col items-center justify-center rounded-2xl border border-champagne/50 px-2 py-3 text-center ${base}`}>
            <p className={`text-[0.65rem] font-semibold uppercase tracking-[0.18em] ${active && variant !== "led" ? "text-champagne" : "opacity-70"}`}>{slot.name}</p>
            <p className="tnum mt-1.5 font-serif text-[clamp(1.25rem,2.8vw,2.4rem)] leading-none">{slot.time}</p>
          </div>
        );
      })}
    </div>
  );
}

export function JamaatStack({
  jamaat,
  activeName,
}: {
  jamaat: JamaatSlot[];
  activeName: string;
}) {
  return (
    <div className="flex min-h-0 flex-col gap-2">
      {jamaat.map((slot) => {
        const active = slot.name === activeName;
        return (
          <div
            key={slot.id}
            className={`flex min-h-0 flex-1 items-center justify-between rounded-2xl border border-champagne/60 px-4 py-2 ${
              active ? "bg-primary text-primary-foreground" : "bg-[oklch(0.945_0.006_100)] text-primary"
            }`}
          >
            <p className={`text-sm font-semibold uppercase tracking-[0.16em] ${active ? "text-champagne" : "opacity-70"}`}>{slot.name}</p>
            <p className="tnum font-serif text-[clamp(1.5rem,3vw,2.6rem)] leading-none">{slot.time}</p>
          </div>
        );
      })}
    </div>
  );
}

export function SolarGrid({
  solar,
  highlightId,
  columns = 3,
  tone = "light",
}: {
  solar: SolarSlot[];
  highlightId: string | null;
  columns?: 3 | 6;
  tone?: "light" | "dark";
}) {
  return (
    <div className={`grid min-h-0 gap-2 ${columns === 6 ? "grid-cols-3 sm:grid-cols-6" : "grid-cols-3"}`}>
      {solar.map((slot) => {
        const Icon = solarIcon[slot.id as keyof typeof solarIcon] ?? Timer;
        const on = highlightId === slot.id;
        const shell =
          tone === "dark"
            ? on
              ? "bg-[oklch(0.84_0.055_80)] text-[oklch(0.22_0.045_175)]"
              : "bg-[oklch(0.26_0.01_145)] text-white/90"
            : on
              ? "bg-primary text-primary-foreground"
              : "bg-[oklch(0.945_0.006_100)] text-primary";
        return (
          <div key={slot.id} className={`flex min-h-0 items-center gap-2 rounded-xl border border-champagne/40 px-2.5 py-2 ${shell}`}>
            <Icon size={16} className="shrink-0 opacity-70" />
            <div className="min-w-0">
              <p className="truncate text-[0.6rem] font-semibold uppercase tracking-[0.14em] opacity-70">{slot.label}</p>
              <p className="tnum font-serif text-lg leading-none sm:text-xl">{slot.time}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function BoardMeta({
  masjid,
  location,
  logoSrc,
  gregorian,
  hijri,
  clock,
  invert = false,
}: {
  masjid: string;
  location: string;
  logoSrc: string;
  gregorian: string;
  hijri: string;
  clock: string;
  invert?: boolean;
}) {
  return (
    <div className="flex min-h-0 items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <img src={logoSrc} alt="" className="h-10 w-10 rounded-xl object-contain sm:h-12 sm:w-12" />
        <div className="min-w-0">
          <p className={`truncate font-serif text-xl leading-tight sm:text-2xl ${invert ? "text-white" : "text-primary"}`}>{masjid}</p>
          <p className={`truncate text-xs tracking-wide ${invert ? "text-white/60" : "text-muted-foreground"}`}>{location}</p>
        </div>
      </div>
      <div className="min-w-0 text-right">
        <p className={`tnum font-serif text-2xl leading-none sm:text-3xl ${invert ? "text-white" : "text-primary"}`}>{clock}</p>
        <p className={`mt-1 truncate text-[0.7rem] ${invert ? "text-white/65" : "text-muted-foreground"}`}>{gregorian}</p>
        <p className={`truncate text-[0.7rem] ${invert ? "text-white/55" : "text-muted-foreground"}`}>{hijri}</p>
      </div>
    </div>
  );
}
