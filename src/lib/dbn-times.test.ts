import { beforeAll, describe, expect, it } from "vitest";
import { dbnDateKey, dbnDayCount, ensureDbnTimes, getDbnDay, padHm, subtractMinutes } from "./dbn-times";
import { defaultJamaatOverrides } from "./jamaat-overrides";
import { resolveTimetable } from "./resolve-timetable";

describe("Durban times table", () => {
  beforeAll(async () => {
    await ensureDbnTimes();
  });

  it("loads a full year of days", () => {
    expect(dbnDayCount()).toBeGreaterThanOrEqual(365);
  });

  it("pads clock values", () => {
    expect(padHm("3:21")).toBe("03:21");
    expect(subtractMinutes("18:33", 3)).toBe("18:30");
  });

  it("looks up 17 November Maghrib / Iftar", () => {
    const day = getDbnDay(new Date("2026-11-17T12:00:00+02:00"));
    expect(dbnDateKey(new Date("2026-11-17T12:00:00+02:00"))).toBe("17 Nov");
    expect(day?.["Magh rib"]).toBe("18:34");
    expect(day?.["Sunrise Starts"]).toBe("4:51");
  });

  it("keeps Zuhr fixed and Maghrib linked when resolving the board", () => {
    const resolved = resolveTimetable(new Date("2026-11-17T12:00:00+02:00"), defaultJamaatOverrides());
    expect(resolved.prayers.find((p) => p.name === "Zuhr")?.jamaat).toBe("12:30");
    expect(resolved.prayers.find((p) => p.name === "Maghrib")?.jamaat).toBe("18:34");
    expect(resolved.secondary.find((s) => s.label === "Sunrise")?.time).toBe("04:51");
    expect(resolved.secondary.find((s) => s.label === "Zawaal")?.time).toBe("11:36");
  });
});
