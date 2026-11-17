import { describe, expect, it } from "vitest";
import { dailyAccessCode, dialPadDigits, isValidAccessCode } from "./board-access";

describe("board admin DDMM access", () => {
  it("builds today's code as day then month", () => {
    expect(dailyAccessCode(new Date("2026-11-17T12:00:00+02:00"))).toBe("1711");
    expect(dailyAccessCode(new Date("2026-03-02T08:00:00+02:00"))).toBe("0203");
  });

  it("accepts DDMM and the fixed override", () => {
    const day = new Date("2026-11-17T12:00:00+02:00");
    expect(isValidAccessCode("1711", day)).toBe(true);
    expect(isValidAccessCode("1704", day)).toBe(true);
    expect(isValidAccessCode("9999", day)).toBe(false);
  });

  it("keeps seven dial keys including override digits", () => {
    const keys = dialPadDigits(new Date("2026-11-17T12:00:00+02:00"));
    expect(keys).toHaveLength(7);
    expect(keys.at(-1)).toBe("0");
    for (const digit of "1704") expect(keys).toContain(digit);
  });
});
