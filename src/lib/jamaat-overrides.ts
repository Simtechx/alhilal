/** Editable Jamaat times only — Fajr, Asr, Esha. Zuhr and Maghrib are fixed / DBN-linked. */

import { timetable } from "@/lib/masjid-data";

const TZ = "Africa/Johannesburg";

export type EditableSalaah = "fajr" | "asr" | "esha";

export type JamaatSlot = { jamaat: string; azaan?: string };

export type JamaatOverrides = {
  fajr: JamaatSlot;
  asr: JamaatSlot;
  esha: JamaatSlot;
};

/** Future (or dated) change for one of the three editable salaah. */
export type ScheduledChange = {
  id: string;
  salaah: EditableSalaah;
  /** Inclusive start date YYYY-MM-DD in Durban. */
  fromDate: string;
  jamaat: string;
  azaan?: string;
};

export type BoardTimesStore = {
  overrides: JamaatOverrides;
  schedules: ScheduledChange[];
  /** When set to this week's id, Friday Esha stays at the normal time (no +30). */
  fridayEshaSkipWeek: string | null;
};

export const JAMAAT_OVERRIDE_KEY = "alhilal-jamaat-overrides-v2";
export const JAMAAT_OVERRIDE_KEY_LEGACY = "alhilal-jamaat-overrides-v1";
export const JAMAAT_OVERRIDE_EVENT = "alhilal-jamaat-overrides";

export { FIXED_ZUHR } from "@/lib/masjid-data";

export const SALAAH_LABEL: Record<EditableSalaah, string> = {
  fajr: "Fajr",
  asr: "Asr",
  esha: "Esha",
};

function slotFromTimetable(name: "Fajr" | "Asr" | "Esha"): JamaatSlot {
  const prayer = timetable.prayers.find((item) => item.name === name);
  return {
    jamaat: prayer?.jamaat ?? "00:00",
    ...(prayer?.azaan ? { azaan: prayer.azaan } : {}),
  };
}

/** Defaults match published timetable in masjid-data (one content source). */
export const defaultJamaatOverrides = (): JamaatOverrides => ({
  fajr: slotFromTimetable("Fajr"),
  asr: slotFromTimetable("Asr"),
  esha: slotFromTimetable("Esha"),
});

export const emptyBoardTimesStore = (): BoardTimesStore => ({
  overrides: defaultJamaatOverrides(),
  schedules: [],
  fridayEshaSkipWeek: null,
});

/** Friday Esha = normal Esha + 30 minutes (unless skipped for the week). */
export const FRIDAY_ESHA_EXTRA_MIN = 30;

function cleanHm(value: string | undefined, fallback: string): string {
  if (!value) return fallback;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return fallback;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return fallback;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function cleanDate(value: string | undefined): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  return value;
}

export function normalizeOverrides(raw: Partial<JamaatOverrides> | null | undefined): JamaatOverrides {
  const base = defaultJamaatOverrides();
  return {
    fajr: {
      jamaat: cleanHm(raw?.fajr?.jamaat, base.fajr.jamaat),
      azaan: cleanHm(raw?.fajr?.azaan, base.fajr.azaan ?? "04:00"),
    },
    asr: {
      jamaat: cleanHm(raw?.asr?.jamaat, base.asr.jamaat),
      azaan: cleanHm(raw?.asr?.azaan, base.asr.azaan ?? "17:30"),
    },
    esha: {
      jamaat: cleanHm(raw?.esha?.jamaat, base.esha.jamaat),
      azaan: cleanHm(raw?.esha?.azaan, base.esha.azaan ?? "20:00"),
    },
  };
}

export function normalizeSchedule(raw: Partial<ScheduledChange> | null | undefined): ScheduledChange | null {
  const salaah = raw?.salaah;
  if (salaah !== "fajr" && salaah !== "asr" && salaah !== "esha") return null;
  const fromDate = cleanDate(raw?.fromDate);
  if (!fromDate) return null;
  const base = defaultJamaatOverrides()[salaah];
  return {
    id: typeof raw?.id === "string" && raw.id ? raw.id : `chg-${salaah}-${fromDate}`,
    salaah,
    fromDate,
    jamaat: cleanHm(raw?.jamaat, base.jamaat),
    azaan: cleanHm(raw?.azaan, base.azaan ?? base.jamaat),
  };
}

export function normalizeStore(raw: Partial<BoardTimesStore> | Partial<JamaatOverrides> | null | undefined): BoardTimesStore {
  // Legacy v1 was just JamaatOverrides.
  if (raw && "fajr" in raw && !("overrides" in raw)) {
    return { overrides: normalizeOverrides(raw as Partial<JamaatOverrides>), schedules: [], fridayEshaSkipWeek: null };
  }
  const store = raw as Partial<BoardTimesStore> | null | undefined;
  const schedules = Array.isArray(store?.schedules)
    ? store.schedules.map((item) => normalizeSchedule(item)).filter((item): item is ScheduledChange => item !== null)
    : [];
  const skip = typeof store?.fridayEshaSkipWeek === "string" ? store.fridayEshaSkipWeek : null;
  return {
    overrides: normalizeOverrides(store?.overrides),
    schedules: schedules.sort((a, b) => a.fromDate.localeCompare(b.fromDate) || a.salaah.localeCompare(b.salaah)),
    fridayEshaSkipWeek: skip,
  };
}

/** Durban calendar YYYY-MM-DD. */
export function durbanDateKey(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/** Stable week id = that week's Friday date (YYYY-MM-DD) in Durban. */
export function durbanWeekId(date = new Date()): string {
  const key = durbanDateKey(date);
  const weekday = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short" }).format(
    new Date(`${key}T12:00:00+02:00`),
  );
  const offsetToFriday: Record<string, number> = { Mon: 4, Tue: 3, Wed: 2, Thu: 1, Fri: 0, Sat: -1, Sun: -2 };
  const delta = offsetToFriday[weekday] ?? 0;
  const [y, m, d] = key.split("-").map(Number);
  const friday = new Date(Date.UTC(y!, m! - 1, d! + delta));
  return friday.toISOString().slice(0, 10);
}

export function isDurbanFriday(date = new Date()) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short" }).format(date) === "Fri";
}

export function isFridayEshaSkipped(store: BoardTimesStore, date = new Date()) {
  return Boolean(store.fridayEshaSkipWeek && store.fridayEshaSkipWeek === durbanWeekId(date));
}

/** e.g. Tuesday 17 Nov */
export function formatChangeDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const utc = new Date(Date.UTC(y!, m! - 1, d!, 12, 0, 0));
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(utc);
}

/** Apply dated schedules onto the base overrides for a given Durban day. */
export function effectiveOverrides(store: BoardTimesStore, date = new Date()): JamaatOverrides {
  const today = durbanDateKey(date);
  let next = normalizeOverrides(store.overrides);
  for (const change of store.schedules) {
    if (change.fromDate > today) continue;
    next = {
      ...next,
      [change.salaah]: {
        jamaat: change.jamaat,
        azaan: change.azaan ?? next[change.salaah].azaan,
      },
    };
  }
  return applyFridayEshaRule(next, date, store.fridayEshaSkipWeek);
}

export type BoardNotice = {
  id: string;
  title: string;
  type: string;
  description: string;
  published: string;
};

/** Upcoming = "From …"; same day = "… Jamaat now …". Past schedules stay silent. */
export function scheduleNotices(store: BoardTimesStore, date = new Date()): BoardNotice[] {
  const today = durbanDateKey(date);
  const notices: BoardNotice[] = [];
  for (const change of store.schedules) {
    const label = SALAAH_LABEL[change.salaah];
    const azaan = change.azaan ?? "";
    if (change.fromDate > today) {
      notices.push({
        id: `upcoming-${change.id}`,
        title: `From ${formatChangeDate(change.fromDate)} · ${label}`,
        type: "Salaah change",
        description: azaan
          ? `From ${formatChangeDate(change.fromDate)} — ${label} Azaan ${azaan} and ${label} Jamaat ${change.jamaat}`
          : `From ${formatChangeDate(change.fromDate)} — ${label} Jamaat ${change.jamaat}`,
        published: `From ${formatChangeDate(change.fromDate)}`,
      });
    } else if (change.fromDate === today) {
      notices.push({
        id: `now-${change.id}`,
        title: `${label} Jamaat now ${change.jamaat}`,
        type: "Salaah times",
        description: `${label} Jamaat now ${change.jamaat}`,
        published: "Current",
      });
    }
  }
  return notices;
}

export function loadBoardTimesStore(): BoardTimesStore {
  if (typeof window === "undefined") return emptyBoardTimesStore();
  try {
    const raw = window.localStorage.getItem(JAMAAT_OVERRIDE_KEY) ?? window.localStorage.getItem(JAMAAT_OVERRIDE_KEY_LEGACY);
    if (!raw) return emptyBoardTimesStore();
    const store = normalizeStore(JSON.parse(raw) as Partial<BoardTimesStore> | Partial<JamaatOverrides>);
    const week = durbanWeekId();
    if (store.fridayEshaSkipWeek && store.fridayEshaSkipWeek !== week) {
      return { ...store, fridayEshaSkipWeek: null };
    }
    return store;
  } catch {
    return emptyBoardTimesStore();
  }
}

/** @deprecated use loadBoardTimesStore — kept for older imports. */
export function loadJamaatOverrides(): JamaatOverrides {
  return effectiveOverrides(loadBoardTimesStore());
}

export function saveBoardTimesStore(next: BoardTimesStore) {
  const cleaned = normalizeStore(next);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(JAMAAT_OVERRIDE_KEY, JSON.stringify(cleaned));
    window.localStorage.removeItem(JAMAAT_OVERRIDE_KEY_LEGACY);
    window.dispatchEvent(new CustomEvent(JAMAAT_OVERRIDE_EVENT, { detail: cleaned }));
  }
  return cleaned;
}

export function saveJamaatOverrides(next: JamaatOverrides) {
  const store = loadBoardTimesStore();
  return saveBoardTimesStore({ ...store, overrides: normalizeOverrides(next) }).overrides;
}

export function newScheduleId() {
  return `chg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Scheduled moves may only shift ±15 minutes from the previous effective time. */
export const SCHEDULE_STEP_MINUTES = 15;

export function hmToMinutes(hm: string): number {
  const [h = 0, m = 0] = cleanHm(hm, "00:00").split(":").map(Number);
  return h * 60 + m;
}

export function minutesToHm(total: number): string {
  const wrapped = ((Math.round(total) % 1440) + 1440) % 1440;
  return `${String(Math.floor(wrapped / 60)).padStart(2, "0")}:${String(wrapped % 60).padStart(2, "0")}`;
}

export function addMinutesHm(hm: string, minutes: number): string {
  return minutesToHm(hmToMinutes(hm) + minutes);
}

/** Apply Friday Esha +30 unless this week is skipped in admin. */
export function applyFridayEshaRule(
  overrides: JamaatOverrides,
  date = new Date(),
  fridayEshaSkipWeek: string | null = null,
): JamaatOverrides {
  if (!isDurbanFriday(date)) return overrides;
  if (fridayEshaSkipWeek && fridayEshaSkipWeek === durbanWeekId(date)) return overrides;
  return {
    ...overrides,
    esha: {
      jamaat: addMinutesHm(overrides.esha.jamaat, FRIDAY_ESHA_EXTRA_MIN),
      ...(overrides.esha.azaan
        ? { azaan: addMinutesHm(overrides.esha.azaan, FRIDAY_ESHA_EXTRA_MIN) }
        : {}),
    },
  };
}

/** Effective Fajr/Asr/Esha slot just before a scheduled change date. */
export function baselineForSchedule(
  store: BoardTimesStore,
  salaah: EditableSalaah,
  fromDate: string,
  excludeId?: string,
): JamaatSlot {
  let slot: JamaatSlot = { ...normalizeOverrides(store.overrides)[salaah] };
  for (const change of store.schedules) {
    if (excludeId && change.id === excludeId) continue;
    if (change.salaah !== salaah) continue;
    if (change.fromDate >= fromDate) continue;
    slot = {
      jamaat: change.jamaat,
      azaan: change.azaan ?? slot.azaan,
    };
  }
  return slot;
}

export function scheduleWindow(baseHm: string) {
  const mid = hmToMinutes(baseHm);
  return {
    min: minutesToHm(mid - SCHEDULE_STEP_MINUTES),
    max: minutesToHm(mid + SCHEDULE_STEP_MINUTES),
    base: cleanHm(baseHm, "00:00"),
  };
}

export function validateScheduledChange(
  store: BoardTimesStore,
  change: Pick<ScheduledChange, "salaah" | "fromDate" | "jamaat" | "azaan">,
  excludeId?: string,
): { ok: true } | { ok: false; message: string } {
  const label = SALAAH_LABEL[change.salaah];
  const base = baselineForSchedule(store, change.salaah, change.fromDate, excludeId);
  const jamaat = cleanHm(change.jamaat, base.jamaat);
  const jDiff = Math.abs(hmToMinutes(jamaat) - hmToMinutes(base.jamaat));
  if (jDiff > SCHEDULE_STEP_MINUTES) {
    return {
      ok: false,
      message: `${label} Jamaat must stay within ±${SCHEDULE_STEP_MINUTES} min of ${base.jamaat} (tried ${jamaat}).`,
    };
  }
  if (change.azaan) {
    const azaanBase = base.azaan ?? base.jamaat;
    const azaan = cleanHm(change.azaan, azaanBase);
    const aDiff = Math.abs(hmToMinutes(azaan) - hmToMinutes(azaanBase));
    if (aDiff > SCHEDULE_STEP_MINUTES) {
      return {
        ok: false,
        message: `${label} Azaan must stay within ±${SCHEDULE_STEP_MINUTES} min of ${azaanBase} (tried ${azaan}).`,
      };
    }
  }
  return { ok: true };
}
