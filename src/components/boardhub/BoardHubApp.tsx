import { useEffect, useState } from "react";
import {
  LAYOUTS,
  boardNow,
  formatClock,
  formatGregorian,
  formatHijri,
  loadSettings,
  nextSolarId,
  resolveCountdown,
  saveSettings,
  type BoardHubSettings,
  type LayoutId,
} from "@/lib/boardhub";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Settings2 } from "lucide-react";
import { BoardScaleStage } from "@/components/board-scale-stage";
import { PanoramicLayout, SmartFocusLayout, SplitCommandLayout, UltraClearLayout } from "./layouts";
import { BoardHubSettingsDrawer } from "./settings";

const order = LAYOUTS.map((item) => item.id);

export function BoardHubApp() {
  const [settings, setSettings] = useState<BoardHubSettings>(() => defaultClientSettings());
  const [tick, setTick] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [chromeHidden, setChromeHidden] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSettings(loadSettings());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveSettings(settings);
  }, [settings, ready]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((n) => n + 1);
      if (settings.demoEnabled) {
        setSettings((prev) => {
          if (!prev.demoEnabled) return prev;
          const [h = 0, m = 0, s = 0] = prev.demoTime.split(":").map(Number);
          const next = h * 3600 + m * 60 + s + 1;
          const wrapped = ((next % 86_400) + 86_400) % 86_400;
          const hh = Math.floor(wrapped / 3600);
          const mm = Math.floor((wrapped % 3600) / 60);
          const ss = wrapped % 60;
          let date = prev.demoDate;
          if (next >= 86_400) {
            const [y, mo, d] = prev.demoDate.split("-").map(Number);
            const bump = new Date(Date.UTC(y!, mo! - 1, d! + 1));
            date = bump.toISOString().slice(0, 10);
          }
          return {
            ...prev,
            demoDate: date,
            demoTime: `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`,
          };
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [settings.demoEnabled]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key >= "1" && event.key <= "4") {
        const next = order[Number(event.key) - 1];
        if (next) setLayout(next);
      }
      if (event.key === "f" || event.key === "F") void toggleFullscreen();
      if (event.key === "s" || event.key === "S") setSettingsOpen((open) => !open);
      if (event.key === "Escape") {
        setSettingsOpen(false);
        if (chromeHidden) setChromeHidden(false);
      }
      if (event.key === "ArrowLeft") stepLayout(-1);
      if (event.key === "ArrowRight") stepLayout(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chromeHidden, settings.layout]);

  useEffect(() => {
    const onFs = () => {
      const active = Boolean(document.fullscreenElement);
      setFullscreen(active);
      setChromeHidden(active);
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const now = boardNow(settings);
  void tick;
  const countdown = resolveCountdown(settings.jamaat, now, settings.jamaatNowMinutes);
  const clock = formatClock(now, settings.clock12h);
  const gregorian = formatGregorian(now);
  const hijri = formatHijri(now, settings.hijriOffset);
  const solarHighlight = settings.highlightNextSolar ? nextSolarId(settings.solar, now) : null;

  function setLayout(layout: LayoutId) {
    setSettings((prev) => ({ ...prev, layout }));
  }

  function stepLayout(dir: -1 | 1) {
    const index = order.indexOf(settings.layout);
    const next = order[(index + dir + order.length) % order.length];
    if (next) setLayout(next);
  }

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      setFullscreen((value) => !value);
      setChromeHidden((value) => !value);
    }
  }

  const layoutProps = { settings, countdown, clock, gregorian, hijri, solarHighlight, now };
  const Layout =
    settings.layout === "panoramic"
      ? PanoramicLayout
      : settings.layout === "led"
        ? UltraClearLayout
        : settings.layout === "split"
          ? SplitCommandLayout
          : SmartFocusLayout;

  return (
    <div className={`relative min-h-dvh bg-[oklch(0.22_0.045_175)] text-foreground ${fullscreen ? "h-dvh overflow-hidden" : ""}`}>
      {!chromeHidden && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center p-3 sm:p-4">
          <div className="pointer-events-auto flex max-w-[min(96vw,72rem)] flex-wrap items-center gap-2 rounded-full border border-champagne/50 bg-[oklch(0.97_0.007_85)/0.92] px-2 py-2 shadow-soft backdrop-blur-md">
            <p className="hidden px-2 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-champagne sm:block">TV Board Preview</p>
            {LAYOUTS.map((item) => {
              const active = settings.layout === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLayout(item.id)}
                  className={`rounded-full px-3 py-1.5 text-left transition ${
                    active ? "bg-primary text-primary-foreground" : "text-primary hover:bg-secondary"
                  }`}
                  title={item.blurb}
                >
                  <span className="block text-[0.65rem] font-semibold tracking-[0.12em] opacity-70">{item.num}</span>
                  <span className="block text-xs font-semibold leading-tight sm:text-sm">{item.label}</span>
                </button>
              );
            })}
            <div className="mx-1 hidden h-8 w-px bg-border sm:block" />
            <button type="button" className="rounded-full border border-border p-2 text-primary" onClick={() => stepLayout(-1)} aria-label="Previous layout">
              <ChevronLeft size={16} />
            </button>
            <button type="button" className="rounded-full border border-border p-2 text-primary" onClick={() => stepLayout(1)} aria-label="Next layout">
              <ChevronRight size={16} />
            </button>
            <button type="button" className="rounded-full border border-border p-2 text-primary" onClick={() => void toggleFullscreen()} aria-label="Fullscreen">
              {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
            <button type="button" className="rounded-full border border-border p-2 text-primary" onClick={() => setSettingsOpen(true)} aria-label="Settings">
              <Settings2 size={16} />
            </button>
          </div>
        </div>
      )}

      {chromeHidden && (
        <button
          type="button"
          className="fixed right-4 top-4 z-40 rounded-full border border-champagne/60 bg-primary/80 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground backdrop-blur"
          onClick={() => setChromeHidden(false)}
        >
          Show controls
        </button>
      )}

      <div className={`mx-auto flex w-full justify-center ${fullscreen ? "h-dvh p-0" : "px-3 pb-6 pt-24 sm:px-6 sm:pt-28"}`}>
        <div
          className={`w-full overflow-hidden rounded-[1.25rem] border border-champagne/40 shadow-soft ${
            fullscreen ? "h-full max-w-none rounded-none border-0" : "aspect-video max-w-[1920px]"
          }`}
        >
          <BoardScaleStage>
            <Layout {...layoutProps} />
          </BoardScaleStage>
        </div>
      </div>

      <BoardHubSettingsDrawer open={settingsOpen} settings={settings} onClose={() => setSettingsOpen(false)} onChange={setSettings} />
    </div>
  );
}

function defaultClientSettings(): BoardHubSettings {
  return {
    masjid: "Masjid Al Hilal",
    location: "Durban, South Africa",
    logoSrc: "/hbelm-176.png",
    backgroundSrc: "/nu/06_nuHilal.webp",
    jamaat: [
      { id: "fajr", name: "Fajr", time: "04:25" },
      { id: "zuhr", name: "Zuhr", time: "12:30" },
      { id: "asr", name: "Asr", time: "17:45" },
      { id: "esha", name: "Esha", time: "20:10" },
    ],
    solar: [
      { id: "subha", label: "Subha Sadiq", time: "03:21" },
      { id: "sehri", label: "Sehri Ends", time: "03:21" },
      { id: "sunrise", label: "Sunrise", time: "04:52" },
      { id: "zawaal", label: "Zawaal", time: "11:41" },
      { id: "sunset", label: "Sunset", time: "18:30" },
      { id: "iftar", label: "Iftar", time: "18:33" },
    ],
    messages: ["Asr Now 17:45 · Esha now 20:10"],
    hijriOffset: 0,
    clock12h: false,
    jamaatNowMinutes: 3,
    highlightNextSolar: true,
    layout: "smart",
    demoEnabled: false,
    demoDate: "2026-11-17",
    demoTime: "12:00:00",
  };
}
