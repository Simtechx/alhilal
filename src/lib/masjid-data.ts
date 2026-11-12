// Single source of truth for masjid content. Replace values only with data approved by the masjid.
export const TZ = "Africa/Johannesburg";

export type Prayer = { name: string; azaan?: string; jamaat: string };

export const timetable = {
  // Set to true once the masjid committee has confirmed these times.
  verified: false,
  effectiveDate: "Sample timetable",
  lastVerified: null as string | null,
  prayers: [
    { name: "Fajr", azaan: "04:05", jamaat: "04:30" },
    { name: "Zuhr", azaan: "12:15", jamaat: "12:45" },
    { name: "Asr", azaan: "15:45", jamaat: "16:00" },
    { name: "Maghrib", azaan: "18:35", jamaat: "18:38" },
    { name: "Esha", azaan: "19:50", jamaat: "20:00" },
  ] as Prayer[],
  secondary: [
    { label: "Sehri ends", time: "03:55" },
    { label: "Sunrise", time: "05:00" },
    { label: "Zawaal", time: "11:52" },
    { label: "Sunset", time: "18:35" },
  ],
};

export const jumuah = {
  speaker: null as string | null,
  times: [
    { label: "First Azaan", time: null as string | null },
    { label: "Bayaan", time: null as string | null },
    { label: "Khutbah", time: null as string | null },
    { label: "Jamaat", time: null as string | null },
  ],
};

export type Recording = { id: string; title: string; speaker: string; date: string; duration?: string; url: string };
// Add verified recordings with real media URLs here.
export const recordings: Recording[] = [];

export type Notice = { id: string; title: string; type: string; description: string; published: string; expires?: string };
export const notices: Notice[] = [];

export const links = {
  archive: "https://ihilal.co.za",
  live: "https://ihilal.co.za",
  directions: "https://www.google.com/maps/search/?api=1&query=Masjid+Al+Hilal+Overport+Durban",
};

/** Minutes since midnight in Durban. */
export function durbanNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).formatToParts(date);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return (g("hour") % 24) * 60 + g("minute") + g("second") / 60;
}

const toMin = (t: string) => { const [h = 0, m = 0] = t.split(":").map(Number); return h * 60 + m; };

/** Next jamaat, rolling to tomorrow's Fajr after Esha. */
export function nextJamaat(prayers: Prayer[], nowMin: number) {
  for (let i = 0; i < prayers.length; i++) {
    const t = toMin(prayers[i]!.jamaat);
    if (t > nowMin) return { index: i, prayer: prayers[i]!, minutesLeft: t - nowMin };
  }
  return { index: 0, prayer: prayers[0]!, minutesLeft: 1440 - nowMin + toMin(prayers[0]!.jamaat) };
}

/** Upcoming Friday (today if Friday) as a Durban date. */
export function nextFriday(date = new Date()) {
  const d = new Date(date.toLocaleString("en-US", { timeZone: TZ }));
  const add = (5 - d.getDay() + 7) % 7;
  d.setDate(d.getDate() + add);
  return d;
}

export function formatCountdown(min: number) {
  const total = Math.max(0, Math.floor(min * 60));
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return h > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m ${String(s).padStart(2, "0")}s`;
}
