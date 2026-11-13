// Single source of truth for masjid content. Replace values only with data approved by the masjid.

/* 1. Locale */
export const TZ = "Africa/Johannesburg";

/* 2. Types */
export type Prayer = { name: string; azaan?: string; jamaat: string };

/* 3. Salaah timetable */
export const timetable = {
  // Published on alhilal.co.za and the masjid notice board on 13 November 2026.
  verified: true,
  effectiveDate: "13 November 2026",
  lastVerified: "2026-11-13",
  prayers: [
    { name: "Fajr", azaan: "04:00", jamaat: "04:25" },
    { name: "Zuhr", azaan: "12:15", jamaat: "12:30" },
    { name: "Asr", azaan: "17:15", jamaat: "17:30" },
    { name: "Maghrib", jamaat: "18:30" },
    { name: "Esha", azaan: "20:00", jamaat: "20:10" },
  ] as Prayer[],
  secondary: [
    { label: "Sehri ends", time: "03:24" },
    { label: "Sunrise", time: "04:53" },
    { label: "Ishraaq", time: "05:08" },
    { label: "Zawaal", time: "11:40" },
    { label: "Sunset", time: "18:27" },
  ],
  notes: [
    "Zuhr Azaan on Sundays and public holidays is 12:15.",
    "On Friday Only, Azaan 12:10 and Khutba at 12:45",
    "Friday Esha is 30 minutes after the normal Esha time (20:40).",
  ],
};

/* 4. Friday / Jumuah */
/** Fixed until Jumuah times come from a live update. Applies in Durban local time. */
export const fridayKhutbah = { replaces: "Zuhr", name: "Khutbah", azaan: "12:10", jamaat: "12:45" };

const timeToMin = (t: string) => {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return h * 60 + m;
};

export function isFriday(date = new Date()) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short" }).format(date) === "Fri";
}

/** Salaah list for a Durban day. Friday shows Khutbah in place of Zuhr until Asr, then Zuhr again. */
export function prayersFor(date = new Date()): Prayer[] {
  if (!isFriday(date)) return timetable.prayers;
  const asr = timetable.prayers.find((prayer) => prayer.name === "Asr");
  if (asr && durbanNow(date) >= timeToMin(asr.jamaat)) return timetable.prayers;
  return timetable.prayers.map((prayer) =>
    prayer.name === fridayKhutbah.replaces ? { name: fridayKhutbah.name, azaan: fridayKhutbah.azaan, jamaat: fridayKhutbah.jamaat } : prayer,
  );
}

export const jumuah = {
  speaker: "Mufti Zubair Bhayat",
  note: "On Friday Only, Azaan 12:10 and Khutba at 12:45",
  times: [
    { label: "First Azaan", time: fridayKhutbah.azaan },
    { label: "Bayaan", time: null as string | null },
    { label: "Khutbah", time: fridayKhutbah.jamaat },
    { label: "Jamaat", time: null as string | null },
  ],
};

/* 5. Audio downloads */
/** Only lecture files hosted for this masjid may be downloaded through the site. */
export function lectureFileUrl(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.hostname !== "soundupload.co.za") return null;
  if (!url.pathname.startsWith("/alhilal/")) return null;
  if (!/\.(mp3|m4a|ogg|wav)$/i.test(url.pathname)) return null;
  return url.href;
}

export type Recording = {
  id: string;
  title: string;
  speaker: string;
  date: string;
  duration?: string;
  url: string;
  category?: string;
  year?: string;
};

/* 6. Notices, story, contact */
export type Notice = { id: string; title: string; type: string; description: string; published: string; expires?: string };
export const notices: Notice[] = [
  {
    id: "asr-from-tuesday",
    title: "Asr Azaan 17:30 · Salaah 17:45",
    type: "Salaah change",
    description: "Insha-Allah from Tuesday, Asr Azaan is 17:30 and Asr Salaah is 17:45.",
    published: "From Tuesday",
  },
  {
    id: "esha-from-tuesday",
    title: "Esha Azaan 20:10 · Salaah 20:20",
    type: "Salaah change",
    description: "Insha-Allah from Tuesday, Esha Azaan is 20:10 and Esha Salaah is 20:20.",
    published: "From Tuesday",
  },
];

export const story = {
  lead: "From the Admiral Hotel and Liquor Store to Masjid Al Hilal.",
  paragraphs: [
    "The Al-Hilal Trust had, with the help of Almighty Allah, completed its project of a huge Masjid and Islamic Dawah Centre in 2004. Serving as a source of guidance and knowledge, it is a centre catering to the needs of Muslims in the greater Durban area.",
    "What started out as a hotel and liquor store is now known as Masjid Al Hilal, helping Muslims fulfil their Islamic obligations and spiritual needs. The centre hosts many local, national and international Dawah groups on an ongoing basis.",
  ],
};

export const contact = {
  address: "139 Crescent Street, Overport, Durban",
  phoneDisplay: "+27 73 123 4517",
  phoneHref: "tel:+27731234517",
  email: "info@alhilal.co.za",
  whatsapp: "https://wa.me/27731234517",
  youtube: "https://www.youtube.com/c/MusjidAlHilalDurbanSA",
};

/* 7. Links and live streams */
export const links = {
  archive: "https://ihilal.co.za/",
  live: "https://mixlr.com/ihilal",
  liveMixlrUser: "ihilal",
  liveEmbed: "https://mixlr.com/users/4215790/embed",
  liveMasjid: "https://www.livemasjid.com/ihilal",
  liveMasjidStatus: "https://www.livemasjid.com/api/status-json.xsl",
  liveMasjidMount: "ihilal",
  /** Direct feeds used by LiveMasjid's own player (mp3 first, then the mount). */
  liveMasjidStreams: [
    { src: "https://relay.livemasjid.com:8443/ihilal.mp3", type: "audio/mpeg" },
    { src: "https://relay.livemasjid.com:8443/ihilal", type: "audio/ogg" },
  ],
  directions: "https://www.google.com/maps/search/?api=1&query=Musjid+Al+Hilal+139+Crescent+Street+Overport+Durban",
  map: "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d6922.421775532976!2d30.998509000000002!3d-29.829334000000003!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1ef70748ae2d6c4d%3A0xb9c3e5d63636e96e!2sMusjid%20Al%20Hilal!5e0!3m2!1sen!2sus!4v1663748121792!5m2!1sen!2sus",
  nikahForm: "https://alhilal.co.za/assets/img/nikaah_form.pdf",
  itikaafForm: "https://alhilal.co.za/Itikaaf%20Form%202026_v1.pdf",
};

/** Year index on the masjid site. Category pages there point at the live playlists. */
export const recordingCatalogue = "https://alhilal.co.za/sound.html";

/* 8. Media */
/** Five hero frames chosen for a clear building, a different angle, and a crop that still reads at 4:3. */
export const heroSlides = [
  { src: "/nu/01_nuHilal.webp", alt: "Masjid Al Hilal from the courtyard in Overport", position: "object-center" },
  { src: "/nu/05_nuHilal.webp", alt: "The Musjid Al Hilal gateway", position: "object-[center_40%]" },
  { src: "/nu/07_nuHilal.webp", alt: "Masjid Al Hilal along the palm-lined street", position: "object-center" },
  { src: "/nu/03_nuHilal.webp", alt: "The masjid entrance at sunset", position: "object-[30%_center]" },
  { src: "/nu/08_nuHilal.webp", alt: "Masjid Al Hilal and its dome in the evening light", position: "object-[65%_center]" },
] as const;

const galleryNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27, 28, 29];
export const gallery = galleryNumbers.map((n) => ({
  src: `https://alhilal.co.za/assets/img/gallery/pic%20${n}.jpg`,
  alt: `Masjid Al Hilal, photo ${n}`,
}));

/* 9. Time helpers */
/** Minutes since midnight in Durban. */
export function durbanNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).formatToParts(date);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return (g("hour") % 24) * 60 + g("minute") + g("second") / 60;
}

/** Next jamaat, rolling to tomorrow's Fajr after Esha. */
export function nextJamaat(prayers: Prayer[], nowMin: number) {
  for (let i = 0; i < prayers.length; i++) {
    const t = timeToMin(prayers[i]!.jamaat);
    if (t > nowMin) return { index: i, prayer: prayers[i]!, minutesLeft: t - nowMin };
  }
  return { index: 0, prayer: prayers[0]!, minutesLeft: 1440 - nowMin + timeToMin(prayers[0]!.jamaat) };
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
