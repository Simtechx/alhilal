import { notices, timetable, TZ } from "@/lib/masjid-data";

/* 1. Types */
export type LayoutId = "smart" | "panoramic" | "led" | "split";

export type JamaatSlot = { id: string; name: string; time: string };
export type SolarSlot = { id: string; label: string; time: string };

export type BoardHubSettings = {
  masjid: string;
  location: string;
  logoSrc: string;
  backgroundSrc: string;
  jamaat: JamaatSlot[];
  solar: SolarSlot[];
  /** Board notices / messages shown on Glass Awqat. */
  messages: string[];
  hijriOffset: number;
  clock12h: boolean;
  jamaatNowMinutes: number;
  highlightNextSolar: boolean;
  layout: LayoutId;
  demoEnabled: boolean;
  demoDate: string;
  demoTime: string;
};

export type CountdownState =
  | { kind: "approaching"; name: string; time: string; totalSec: number; tomorrow: boolean }
  | { kind: "now"; name: string; time: string; remainSec: number };

export type PeriodState = {
  current: JamaatSlot | null;
  next: JamaatSlot;
  progress: number;
  startTime: string;
  endTime: string;
};

export const LAYOUTS: { id: LayoutId; num: string; label: string; blurb: string }[] = [
  { id: "smart", num: "01", label: "Smart Focus", blurb: "Large countdown, four tiles, compact solar footer" },
  { id: "panoramic", num: "02", label: "Glass Awqat", blurb: "Frosted photo board with awqat grid and notices" },
  { id: "led", num: "03", label: "Ultra Clear LED", blurb: "High-contrast charcoal board for distance" },
  { id: "split", num: "04", label: "Split Command Centre", blurb: "Left countdown, right list, full solar bar" },
];

const STORAGE_KEY = "alhilal-boardhub-v1";

/* 2. Defaults — site theme values; four Jamaat tiles per PRD (Maghrib shown as Iftar) */
function fajr() {
  return timetable.prayers.find((p) => p.name === "Fajr")?.jamaat ?? "04:25";
}
function zuhr() {
  return timetable.prayers.find((p) => p.name === "Zuhr")?.jamaat ?? "12:30";
}
function asr() {
  return timetable.prayers.find((p) => p.name === "Asr")?.jamaat ?? "17:45";
}
function esha() {
  return timetable.prayers.find((p) => p.name === "Esha")?.jamaat ?? "20:10";
}
function secondary(label: string, fallback: string) {
  return timetable.secondary.find((item) => item.label === label)?.time ?? fallback;
}
function maghrib() {
  return timetable.prayers.find((p) => p.name === "Maghrib")?.jamaat ?? "18:33";
}

export function defaultSettings(): BoardHubSettings {
  const now = new Date();
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);

  return {
    masjid: "Masjid Al Hilal",
    location: "Durban, South Africa",
    logoSrc: "/hbelm-176.png",
    backgroundSrc: "/nu/06_nuHilal.webp",
    jamaat: [
      { id: "fajr", name: "Fajr", time: fajr() },
      { id: "zuhr", name: "Zuhr", time: zuhr() },
      { id: "asr", name: "Asr", time: asr() },
      { id: "esha", name: "Esha", time: esha() },
    ],
    solar: [
      { id: "subha", label: "Subha Sadiq", time: secondary("Sehri ends", "03:21") },
      { id: "sehri", label: "Sehri Ends", time: secondary("Sehri ends", "03:21") },
      { id: "sunrise", label: "Sunrise", time: secondary("Sunrise", "04:52") },
      { id: "zawaal", label: "Zawaal", time: secondary("Zawaal", "11:41") },
      { id: "sunset", label: "Sunset", time: secondary("Sunset", "18:30") },
      { id: "iftar", label: "Iftar", time: maghrib() },
    ],
    messages: defaultMessages(),
    hijriOffset: 0,
    clock12h: false,
    jamaatNowMinutes: 3,
    highlightNextSolar: true,
    layout: "smart",
    demoEnabled: false,
    demoDate: date,
    demoTime: time,
  };
}

function defaultMessages() {
  const fromSite = notices.map((item) => item.title).filter(Boolean);
  if (fromSite.length > 0) return fromSite.slice(0, 4);
  return ["Please keep phones on silent inside the musallah.", "Jumuah parking — use Crescent Street entrances."];
}

/* 3. Persistence */
export function loadSettings(): BoardHubSettings {
  if (typeof window === "undefined") return defaultSettings();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSettings();
    const parsed = JSON.parse(raw) as Partial<BoardHubSettings>;
    const base = defaultSettings();
    return {
      ...base,
      ...parsed,
      jamaat: parsed.jamaat?.length === 4 ? parsed.jamaat : base.jamaat,
      solar: parsed.solar?.length === 6 ? parsed.solar : base.solar,
      messages: Array.isArray(parsed.messages) && parsed.messages.length > 0 ? parsed.messages.map(String) : base.messages,
    };
  } catch {
    return defaultSettings();
  }
}

export function saveSettings(settings: BoardHubSettings) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

/* 4. Time helpers */
export function parseHm(value: string): number {
  const [h = 0, m = 0, s = 0] = value.split(":").map(Number);
  return h * 3600 + m * 60 + s;
}

export function formatClock(date: Date, clock12h: boolean) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: clock12h,
  }).format(date);
}

export function formatGregorian(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatHijri(date: Date, offsetDays: number) {
  const shifted = new Date(date.getTime() + offsetDays * 86_400_000);
  return new Intl.DateTimeFormat("en-GB-u-ca-islamic-umalqura", {
    timeZone: TZ,
    day: "numeric",
    month: "long",
    year: "numeric",
  })
    .formatToParts(shifted)
    .filter((part) => part.type !== "era")
    .map((part) => part.value)
    .join("")
    .trim();
}

export function formatHms(totalSec: number) {
  const sec = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Wall clock in Africa/Johannesburg, or demo override. */
export function boardNow(settings: BoardHubSettings, real = new Date()): Date {
  if (!settings.demoEnabled) return real;
  const [y, mo, d] = settings.demoDate.split("-").map(Number);
  const [hh = 0, mm = 0, ss = 0] = settings.demoTime.split(":").map(Number);
  // Construct as local Johannesburg wall time via ISO with fixed offset (+02:00).
  const iso = `${String(y).padStart(4, "0")}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}+02:00`;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? real : parsed;
}

function wallSeconds(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return (g("hour") % 24) * 3600 + g("minute") * 60 + g("second");
}

/** Next Jamaat / JAMAAT NOW — shared by every layout. */
export function resolveCountdown(jamaat: JamaatSlot[], now: Date, jamaatNowMinutes: number): CountdownState {
  const nowSec = wallSeconds(now);
  const windowSec = Math.max(0, jamaatNowMinutes) * 60;
  const slots = jamaat.map((slot) => ({ ...slot, at: parseHm(slot.time) }));

  for (const slot of slots) {
    if (nowSec >= slot.at && nowSec < slot.at + windowSec) {
      return { kind: "now", name: slot.name, time: slot.time, remainSec: slot.at + windowSec - nowSec };
    }
  }

  for (const slot of slots) {
    if (slot.at > nowSec) {
      return { kind: "approaching", name: slot.name, time: slot.time, totalSec: slot.at - nowSec, tomorrow: false };
    }
  }

  const first = slots[0];
  if (!first) return { kind: "approaching", name: "Fajr", time: "00:00", totalSec: 0, tomorrow: true };
  return {
    kind: "approaching",
    name: first.name,
    time: first.time,
    totalSec: 86_400 - nowSec + first.at,
    tomorrow: true,
  };
}

export function nextSolarId(solar: SolarSlot[], now: Date): string | null {
  const nowSec = wallSeconds(now);
  for (const slot of solar) {
    if (parseHm(slot.time) > nowSec) return slot.id;
  }
  return solar[0]?.id ?? null;
}

/** Current prayer window from last started Jamaat through the next — for progress rails. */
export function resolvePeriod(jamaat: JamaatSlot[], now: Date): PeriodState {
  const nowSec = wallSeconds(now);
  const slots = jamaat.map((slot) => ({ ...slot, at: parseHm(slot.time) }));
  const first = slots[0] ?? { id: "fajr", name: "Fajr", time: "00:00", at: 0 };
  const last = slots[slots.length - 1] ?? first;

  let current: (JamaatSlot & { at: number }) | null = null;
  let next = first;

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]!;
    if (slot.at <= nowSec) current = slot;
    else {
      next = slot;
      break;
    }
  }

  if (!current) {
    const start = last.at - 86_400;
    const end = first.at;
    const progress = end > start ? Math.min(1, Math.max(0, (nowSec - start) / (end - start))) : 0;
    return { current: null, next: first, progress, startTime: last.time, endTime: first.time };
  }

  if (current.id === last.id && nowSec >= last.at) {
    const end = first.at + 86_400;
    const progress = Math.min(1, Math.max(0, (nowSec - current.at) / (end - current.at)));
    return { current, next: first, progress, startTime: current.time, endTime: first.time };
  }

  const end = next.at;
  const progress = end > current.at ? Math.min(1, Math.max(0, (nowSec - current.at) / (end - current.at))) : 0;
  return { current, next, progress, startTime: current.time, endTime: next.time };
}
