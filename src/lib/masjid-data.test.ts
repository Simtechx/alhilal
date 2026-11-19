import { describe, it, expect } from "vitest";
import { isFriday, lectureFileUrl, nextJamaat, nextFriday } from "./masjid-data";
import { prayersFor } from "./resolve-timetable";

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
  const fridayMorning = new Date("2026-11-13T10:00:00Z"); // 12:00 SAST
  const fridayBeforeThree = new Date("2026-11-13T12:30:00Z"); // 14:30 SAST
  const fridayAtThree = new Date("2026-11-13T13:00:00Z"); // 15:00 SAST
  const thursday = new Date("2026-11-12T10:00:00Z");
  it("is Friday in Durban", () => expect(isFriday(fridayMorning)).toBe(true));
  it("replaces Zuhr with Khutbah before 3pm on Friday", () => {
    expect(prayersFor(fridayMorning).find((p) => p.name === "Khutbah")?.jamaat).toBe("12:45");
    expect(prayersFor(fridayMorning).find((p) => p.name === "Khutbah")?.azaan).toBe("12:10");
    expect(prayersFor(fridayMorning).some((p) => p.name === "Zuhr")).toBe(false);
    expect(prayersFor(fridayBeforeThree).some((p) => p.name === "Khutbah")).toBe(true);
  });
  it("switches the Khutbah block back to Zuhr from 3pm on Friday", () => {
    expect(prayersFor(fridayAtThree).find((p) => p.name === "Zuhr")?.jamaat).toBe("12:30");
    expect(prayersFor(fridayAtThree).find((p) => p.name === "Zuhr")?.azaan).toBe("12:15");
    expect(prayersFor(fridayAtThree).some((p) => p.name === "Khutbah")).toBe(false);
  });
  it("keeps Zuhr on other days", () => {
    expect(prayersFor(thursday).find((p) => p.name === "Zuhr")?.azaan).toBe("12:15");
    expect(prayersFor(thursday).find((p) => p.name === "Zuhr")?.jamaat).toBe("12:30");
  });
});
