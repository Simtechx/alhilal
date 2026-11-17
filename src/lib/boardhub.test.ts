import { describe, expect, it } from "vitest";
import { formatHms, parseHm, resolveCountdown, resolvePeriod } from "./boardhub";

const jamaat = [
  { id: "fajr", name: "Fajr", time: "04:25" },
  { id: "zuhr", name: "Zuhr", time: "12:30" },
  { id: "asr", name: "Asr", time: "17:45" },
  { id: "esha", name: "Esha", time: "20:10" },
];

describe("boardhub countdown", () => {
  it("formats hms without shifting digits", () => {
    expect(formatHms(3780)).toBe("01:03:00");
    expect(parseHm("12:30")).toBe(12 * 3600 + 30 * 60);
  });

  it("targets the next Jamaat before Zuhr", () => {
    const now = new Date("2026-11-17T08:00:00+02:00");
    const state = resolveCountdown(jamaat, now, 3);
    expect(state.kind).toBe("approaching");
    if (state.kind === "approaching") {
      expect(state.name).toBe("Zuhr");
      expect(state.time).toBe("12:30");
    }
  });

  it("holds Jamaat Now after a Jamaat begins", () => {
    const now = new Date("2026-11-17T12:31:00+02:00");
    const state = resolveCountdown(jamaat, now, 3);
    expect(state.kind).toBe("now");
    if (state.kind === "now") expect(state.name).toBe("Zuhr");
  });

  it("rolls to tomorrow Fajr after Esha", () => {
    const now = new Date("2026-11-17T22:00:00+02:00");
    const state = resolveCountdown(jamaat, now, 3);
    expect(state.kind).toBe("approaching");
    if (state.kind === "approaching") {
      expect(state.name).toBe("Fajr");
      expect(state.tomorrow).toBe(true);
    }
  });
});

describe("boardhub period rail", () => {
  it("tracks progress from current Jamaat toward the next", () => {
    const now = new Date("2026-11-17T15:00:00+02:00");
    const period = resolvePeriod(jamaat, now);
    expect(period.current?.name).toBe("Zuhr");
    expect(period.next.name).toBe("Asr");
    expect(period.progress).toBeGreaterThan(0.4);
    expect(period.progress).toBeLessThan(0.6);
  });
});
