import { afterEach, describe, expect, it, vi } from "vitest";
import { isIosDevice, isIosSafari, isStandaloneDisplay } from "./pwa";
import { pwaUpdateLabel } from "./pwa-update";

describe("pwa helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("detects iPhone as an iOS device", () => {
    vi.stubGlobal("navigator", {
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
      platform: "iPhone",
      maxTouchPoints: 5,
    });
    expect(isIosDevice()).toBe(true);
    expect(isIosSafari()).toBe(true);
  });

  it("treats iOS Chrome as needing Add to Home Screen", () => {
    vi.stubGlobal("navigator", {
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 CriOS/120.0.0.0 Mobile/15E148",
      platform: "iPhone",
      maxTouchPoints: 5,
    });
    expect(isIosDevice()).toBe(true);
    expect(isIosSafari()).toBe(false);
  });

  it("detects standalone display mode", () => {
    vi.stubGlobal("window", {
      matchMedia: (query: string) => ({ matches: query.includes("standalone") }),
    });
    vi.stubGlobal("navigator", { userAgent: "Mozilla/5.0" });
    expect(isStandaloneDisplay()).toBe(true);
  });
});

describe("pwaUpdateLabel", () => {
  it("describes each update phase", () => {
    expect(pwaUpdateLabel("checking")).toMatch(/Checking/i);
    expect(pwaUpdateLabel("downloading")).toMatch(/Downloading/i);
    expect(pwaUpdateLabel("ready")).toMatch(/ready/i);
    expect(pwaUpdateLabel("applying")).toMatch(/Applying/i);
    expect(pwaUpdateLabel("idle")).toBe("");
  });
});
