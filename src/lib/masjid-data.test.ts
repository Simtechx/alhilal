import { describe, it, expect } from "vitest";
import { nextJamaat, nextFriday } from "./masjid-data";

const p = [
  { name: "Fajr", jamaat: "04:30" }, { name: "Zuhr", jamaat: "12:45" },
  { name: "Asr", jamaat: "16:00" }, { name: "Maghrib", jamaat: "18:38" }, { name: "Esha", jamaat: "20:00" },
];
describe("next jamaat", () => {
  it("picks Zuhr at 10:00", () => expect(nextJamaat(p, 600).prayer.name).toBe("Zuhr"));
  it("rolls to tomorrow's Fajr after Esha", () => {
    const r = nextJamaat(p, 21 * 60);
    expect(r.prayer.name).toBe("Fajr");
    expect(r.minutesLeft).toBe(180 + 270);
  });
});
describe("next friday", () => {
  it("is always a Friday", () => expect(nextFriday(new Date("2026-11-12T10:00:00Z")).getDay()).toBe(5));
});
