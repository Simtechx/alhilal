import { useLayoutEffect, useState } from "react";

/** Same desk pattern as Hilal Updates: daily DDMM, plus a fixed override. */
export const BOARD_ACCESS_OVERRIDE_PIN = "1704";
export const BOARD_ACCESS_PIN_LENGTH = 4;

const AUTH_KEY = "alhilal.board-admin-auth";
const TZ = "Africa/Johannesburg";

let grantedDate: string | null = null;
const listeners = new Set<() => void>();

function durbanParts(d = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return { year: g("year"), month: g("month"), day: g("day") };
}

function isoDate(d = new Date()) {
  const { year, month, day } = durbanParts(d);
  return `${year}-${month}-${day}`;
}

function notify() {
  for (const fn of listeners) fn();
}

function clearStoredGrant() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_KEY);
}

/** Today's rotating 4-digit key — day then month, e.g. 17 Nov → 1711. */
export function dailyAccessCode(d = new Date()) {
  const { month, day } = durbanParts(d);
  return `${day}${month}`;
}

function normalizePin(code: string) {
  return String(code ?? "").replace(/\D/g, "").slice(0, BOARD_ACCESS_PIN_LENGTH);
}

export function isValidAccessCode(code: string, d = new Date()) {
  const pin = normalizePin(code);
  return pin === BOARD_ACCESS_OVERRIDE_PIN || pin === dailyAccessCode(d);
}

/** Seven dial keys. Override digits 1-7-0-4 are never dropped. */
export function dialPadDigits(d = new Date()) {
  const keys = new Set<string>([...BOARD_ACCESS_OVERRIDE_PIN, "0"]);
  for (const n of dailyAccessCode(d)) {
    if (keys.size >= 7) break;
    keys.add(n);
  }
  const unused = ["1", "2", "3", "4", "5", "6", "7", "8", "9"].filter((n) => !keys.has(n));
  let seed = Number(isoDate(d).replaceAll("-", ""));
  const next = () => {
    seed = (seed * 1_103_515_245 + 12_345) & 2_147_483_647;
    return seed;
  };
  for (let i = unused.length - 1; i > 0; i -= 1) {
    const j = next() % (i + 1);
    const tmp = unused[i]!;
    unused[i] = unused[j]!;
    unused[j] = tmp;
  }
  for (const n of unused) {
    if (keys.size >= 7) break;
    keys.add(n);
  }
  return [...[...keys].filter((n) => n !== "0").sort((a, b) => Number(a) - Number(b)), "0"];
}

export function isAccessUnlocked() {
  if (typeof window === "undefined") return false;
  const today = isoDate();
  if (grantedDate === today) return true;
  grantedDate = null;
  const saved = window.localStorage.getItem(AUTH_KEY);
  if (saved === today) return true;
  if (saved) clearStoredGrant();
  return false;
}

export function grantAccess(untilMidnight: boolean) {
  if (typeof window === "undefined") return;
  const today = isoDate();
  if (untilMidnight) {
    grantedDate = null;
    window.localStorage.setItem(AUTH_KEY, today);
  } else {
    window.localStorage.removeItem(AUTH_KEY);
    grantedDate = today;
  }
  notify();
}

export function revokeAccess() {
  grantedDate = null;
  clearStoredGrant();
  notify();
}

export function subscribeAccessChange(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useAccessUnlocked() {
  const [unlocked, setUnlocked] = useState(false);
  useLayoutEffect(() => {
    const sync = () => setUnlocked(isAccessUnlocked());
    sync();
    return subscribeAccessChange(sync);
  }, []);
  return unlocked;
}

function scheduleMidnightClear() {
  if (typeof window === "undefined") return;
  const now = new Date();
  const { year, month, day } = durbanParts(now);
  const next = new Date(`${year}-${month}-${day}T00:00:00+02:00`);
  next.setDate(next.getDate() + 1);
  const wait = Math.max(1000, next.getTime() - now.getTime());
  window.setTimeout(() => {
    grantedDate = null;
    clearStoredGrant();
    notify();
    scheduleMidnightClear();
  }, wait);
}

if (typeof window !== "undefined") {
  scheduleMidnightClear();
  window.addEventListener("focus", () => {
    if (!isAccessUnlocked()) notify();
  });
}
