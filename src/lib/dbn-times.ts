import dbnTimes from "@/data/dbn_times.json";

const TZ = "Africa/Johannesburg";

/** One calendar day from the Durban perpetual timetable (masjid-durban / mip-updates source). */
export type DbnDay = {
  Date: string;
  "Suhoor Ends": string;
  Fajr: string;
  "Sunrise Starts": string;
  Ishraaq: string;
  "Salaatud Dhuha": string;
  "Zawaal Starts": string;
  "Zuhr Starts": string;
  "Asr (S)": string;
  "Asr (H)": string;
  "Magh rib": string;
  "Isha (S)": string;
  "Isha (H)": string;
  Months: string;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

const byDate = new Map<string, DbnDay>();
for (const row of dbnTimes as DbnDay[]) {
  byDate.set(row.Date.trim(), row);
}

/** Pad "3:21" → "03:21". */
export function padHm(value: string): string {
  const [h = "0", m = "00"] = value.trim().split(":");
  return `${h.padStart(2, "0")}:${m.padStart(2, "0")}`;
}

/** Durban wall-date key matching the JSON, e.g. "17 Nov". */
export function dbnDateKey(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    day: "2-digit",
    month: "short",
  }).formatToParts(date);
  const day = parts.find((part) => part.type === "day")?.value ?? "01";
  const mon = parts.find((part) => part.type === "month")?.value ?? "Jan";
  const month = MONTHS.find((item) => item.toLowerCase() === mon.toLowerCase().slice(0, 3)) ?? mon.slice(0, 3);
  return `${day} ${month}`;
}

export function getDbnDay(date = new Date()): DbnDay | null {
  return byDate.get(dbnDateKey(date)) ?? null;
}

/** Subtract minutes from an HH:mm clock (wraps within the day). */
export function subtractMinutes(hm: string, minutes: number): string {
  const [h = 0, m = 0] = padHm(hm).split(":").map(Number);
  const total = (((h * 60 + m - minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function dbnDayCount() {
  return byDate.size;
}
