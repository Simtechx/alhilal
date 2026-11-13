import { describe, it, expect } from "vitest";
import { isFriday, lectureFileUrl, nextJamaat, nextFriday, prayersFor } from "./masjid-data";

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
describe("lecture download", () => {
  it("allows a masjid lecture file", () => {
    expect(lectureFileUrl("https://soundupload.co.za/alhilal/wp-content/uploads/2026/11/talk.mp3")).toBe("https://soundupload.co.za/alhilal/wp-content/uploads/2026/11/talk.mp3");
  });
  it("rejects other hosts", () => {
    expect(lectureFileUrl("https://example.com/alhilal/talk.mp3")).toBeNull();
    expect(lectureFileUrl("https://soundupload.co.za/other/talk.mp3")).toBeNull();
  });
});
describe("next friday", () => {
  it("is always a Friday", () => expect(nextFriday(new Date("2026-11-12T10:00:00Z")).getDay()).toBe(5));
});
describe("friday khutbah", () => {
  const friday = new Date("2026-11-13T10:00:00Z");
  const thursday = new Date("2026-11-12T10:00:00Z");
  it("is Friday in Durban", () => expect(isFriday(friday)).toBe(true));
  it("replaces Zuhr with Khutbah at 12:45 on Friday only", () => {
    expect(prayersFor(friday).find((p) => p.name === "Khutbah")?.jamaat).toBe("12:45");
    expect(prayersFor(friday).find((p) => p.name === "Khutbah")?.azaan).toBe("12:10");
    expect(prayersFor(thursday).find((p) => p.name === "Zuhr")?.azaan).toBe("12:15");
    expect(prayersFor(friday).some((p) => p.name === "Zuhr")).toBe(false);
    expect(prayersFor(thursday).find((p) => p.name === "Zuhr")?.jamaat).toBe("12:30");
  });
});
