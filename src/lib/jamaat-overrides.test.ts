import { describe, expect, it } from "vitest";
import {
  addMinutesHm,
  effectiveOverrides,
  emptyBoardTimesStore,
  formatChangeDate,
  scheduleNotices,
  validateScheduledChange,
  type BoardTimesStore,
} from "./jamaat-overrides";

const store: BoardTimesStore = {
  ...emptyBoardTimesStore(),
  overrides: {
    fajr: { jamaat: "04:25", azaan: "04:00" },
    asr: { jamaat: "17:45", azaan: "17:30" },
    esha: { jamaat: "20:10", azaan: "20:00" },
  },
  schedules: [
    {
      id: "asr-1",
      salaah: "asr",
      fromDate: "2026-11-20",
      jamaat: "17:50",
      azaan: "17:35",
    },
  ],
};

describe("scheduled jamaat changes", () => {
  it("keeps current times before the change date", () => {
    const before = effectiveOverrides(store, new Date("2026-11-17T12:00:00+02:00"));
    expect(before.asr.jamaat).toBe("17:45");
  });

  it("applies times on and after the change date", () => {
    const onDay = effectiveOverrides(store, new Date("2026-11-20T12:00:00+02:00"));
    expect(onDay.asr.jamaat).toBe("17:50");
    expect(onDay.asr.azaan).toBe("17:35");
  });

  it("shows From… before the day and Now… on the day", () => {
    const upcoming = scheduleNotices(store, new Date("2026-11-17T12:00:00+02:00"));
    expect(upcoming[0]?.description).toContain("From");
    expect(upcoming[0]?.description).toContain("Asr Azaan 17:35");
    expect(upcoming[0]?.description).toContain("Asr Jamaat 17:50");

    const today = scheduleNotices(store, new Date("2026-11-20T12:00:00+02:00"));
    expect(today[0]?.description).toBe("Asr Jamaat now 17:50");
  });

  it("formats the change date for the board", () => {
    expect(formatChangeDate("2026-11-17")).toContain("17");
    expect(formatChangeDate("2026-11-17")).toContain("Nov");
  });

  it("rejects scheduled jumps larger than 15 minutes", () => {
    const ok = validateScheduledChange(store, {
      salaah: "asr",
      fromDate: "2026-11-18",
      jamaat: "17:50",
      azaan: "17:30",
    });
    expect(ok.ok).toBe(true);

    const radical = validateScheduledChange(store, {
      salaah: "asr",
      fromDate: "2026-11-18",
      jamaat: "18:30",
      azaan: "17:30",
    });
    expect(radical.ok).toBe(false);
  });

  it("allows many small scheduled steps", () => {
    const stepped: BoardTimesStore = {
      ...store,
      schedules: [
        { id: "a1", salaah: "asr", fromDate: "2026-11-18", jamaat: "17:50", azaan: "17:35" },
        { id: "a2", salaah: "asr", fromDate: "2026-11-25", jamaat: "18:00", azaan: "17:45" },
      ],
    };
    expect(effectiveOverrides(stepped, new Date("2026-11-26T12:00:00+02:00")).asr.jamaat).toBe("18:00");
    expect(
      validateScheduledChange(stepped, {
        salaah: "asr",
        fromDate: "2026-12-01",
        jamaat: "18:10",
        azaan: "17:55",
      }).ok,
    ).toBe(true);
  });

  it("adds 30 minutes to Friday Esha unless skipped for the week", () => {
    const friday = new Date("2026-11-20T18:00:00+02:00"); // Friday
    const normal = effectiveOverrides(store, friday);
    expect(normal.esha.jamaat).toBe(addMinutesHm(store.overrides.esha.jamaat, 30));

    const skipped: BoardTimesStore = { ...store, fridayEshaSkipWeek: "2026-11-20" };
    expect(effectiveOverrides(skipped, friday).esha.jamaat).toBe("20:10");
  });
});
