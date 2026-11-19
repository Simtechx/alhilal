import { formatHms, resolvePeriod, type BoardHubSettings, type CountdownState, type JamaatSlot } from "@/lib/boardhub";
import { BoardMeta, CountdownPanel, JamaatStack, JamaatTiles, SolarGrid } from "./shared";

type LayoutProps = {
  settings: BoardHubSettings;
  countdown: CountdownState;
  clock: string;
  gregorian: string;
  hijri: string;
  solarHighlight: string | null;
  now: Date;
};

/** Premium grey frost — light glass over the masjid photo. */
const glass =
  "rounded-[1.35rem] border border-white/30 bg-[oklch(0.78_0.008_95)/0.34] shadow-[inset_0_1px_0_oklch(1_0_0_/0.35),0_20px_48px_-30px_black] backdrop-blur-xl";
const glassInset =
  "rounded-2xl border border-white/22 bg-[oklch(0.62_0.01_95)/0.28] shadow-[inset_0_1px_0_oklch(1_0_0_/0.22)] backdrop-blur-md";
const pillTone: Record<string, string> = {
  fajr: "bg-[oklch(0.52_0.08_230)]",
  zuhr: "bg-[oklch(0.48_0.06_95)]",
  asr: "bg-[oklch(0.50_0.09_155)]",
  esha: "bg-[oklch(0.48_0.09_25)]",
};

function displayTime(value: string, clock12h: boolean) {
  if (!clock12h) return value.slice(0, 5);
  const [h = 0, m = 0] = value.split(":").map(Number);
  const hour = ((h + 11) % 12) + 1;
  const suffix = h >= 12 ? "PM" : "AM";
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function SmartFocusLayout(props: LayoutProps) {
  const { settings, countdown, clock, gregorian, hijri, solarHighlight } = props;
  return (
    <div className="flex h-full min-h-0 flex-col gap-5 bg-[oklch(0.97_0.007_85)] p-8">
      <BoardMeta masjid={settings.masjid} location={settings.location} logoSrc={settings.logoSrc} gregorian={gregorian} hijri={hijri} clock={clock} />
      <div className="grid min-h-0 flex-1 place-items-center rounded-[1.75rem] border border-champagne bg-[oklch(0.94_0.012_145)] px-8 py-8">
        <CountdownPanel countdown={countdown} />
      </div>
      <JamaatTiles jamaat={settings.jamaat} activeName={countdown.name} variant="olive" />
      <SolarGrid solar={settings.solar} highlightId={solarHighlight} columns={3} />
    </div>
  );
}

/** Glass Awqat — grey frost panels, awqat grid, and notices strip. */
export function PanoramicLayout(props: LayoutProps) {
  const { settings, countdown, gregorian, hijri, solarHighlight, now } = props;
  const period = resolvePeriod(settings.jamaat, now);
  const clockLabel = countdown.kind === "now" ? formatHms(countdown.remainSec) : formatHms(countdown.totalSec);
  const upcomingLabel = countdown.kind === "now" ? "Jamaat Now" : "Upcoming Salaah";
  const currentName = period.current?.name ?? "Overnight";
  const progressPct = `${Math.round(period.progress * 100)}%`;
  const messages = settings.messages.filter((line) => line.trim().length > 0);

  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden text-white">
      <img src={settings.backgroundSrc} alt="" className="absolute inset-0 h-full w-full scale-105 object-cover object-[68%_28%] blur-[1.5px] saturate-[0.92]" />
      <div className="absolute inset-0 bg-[oklch(0.28_0.02_95)/0.42]" />
      <div className="absolute inset-0 bg-gradient-to-br from-[oklch(0.22_0.03_175)/0.35] via-transparent to-[oklch(0.35_0.03_85)/0.28]" />

      <div className="relative z-[1] flex h-full min-h-0 flex-col gap-4 p-7">
        <header className="flex min-h-0 items-start justify-between gap-6">
          <div className="flex min-w-0 items-center gap-4">
            <img src={settings.logoSrc} alt="" className="h-16 w-16 rounded-full border border-white/40 bg-white/85 object-contain p-1.5" />
            <div className="min-w-0">
              <p className="truncate font-serif text-4xl leading-tight drop-shadow">{settings.masjid}</p>
              <p className="truncate text-sm font-semibold tracking-[0.04em] text-champagne">{settings.location}</p>
            </div>
          </div>
          <div className="min-w-0 text-right">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/75">{gregorian}</p>
            <p className="mt-1 font-serif text-3xl leading-tight text-champagne">{hijri}</p>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-[0.9fr_1.35fr] gap-4">
          <div className="flex min-h-0 flex-col gap-4">
            <section className={`${glass} flex min-h-0 flex-[1.15] flex-col justify-center px-7 py-6`}>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/75">{upcomingLabel}</p>
              <p className="mt-2 font-serif text-6xl leading-none tracking-tight">{countdown.name}</p>
              <p className="tnum mt-3 font-serif text-8xl leading-none tracking-wide text-champagne">{clockLabel}</p>
              <p className="mt-4">
                <span className="inline-flex rounded-full border border-champagne/80 bg-black/15 px-4 py-1.5 text-lg font-semibold text-champagne">
                  {displayTime(countdown.time, settings.clock12h)}
                </span>
              </p>
            </section>

            <section className={`${glass} flex min-h-0 flex-1 flex-col justify-center px-7 py-5`}>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/75">Current Salaah</p>
              <p className="mt-2 font-serif text-4xl leading-none">{currentName}</p>
              <div className="mt-5">
                <div className="relative h-2.5 rounded-full bg-black/20">
                  <div className="absolute inset-y-0 left-0 rounded-full bg-champagne" style={{ width: progressPct }} />
                  <span
                    className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/80 bg-champagne shadow"
                    style={{ left: progressPct }}
                  />
                </div>
                <div className="mt-3 flex items-end justify-between gap-3 text-xs uppercase tracking-[0.14em] text-white/60">
                  <div>
                    <p>Start</p>
                    <p className="tnum mt-1 text-lg font-semibold normal-case tracking-normal text-white/90">{displayTime(period.startTime, settings.clock12h)}</p>
                  </div>
                  <div className="text-right">
                    <p>End</p>
                    <p className="tnum mt-1 text-lg font-semibold normal-case tracking-normal text-white/90">{displayTime(period.endTime, settings.clock12h)}</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <section className={`${glass} flex min-h-0 flex-col px-5 py-5`}>
            <p className="px-1 text-xs font-semibold uppercase tracking-[0.22em] text-white/75">Today&apos;s Awqat Times</p>
            <div className="mt-3 grid min-h-0 flex-1 grid-cols-2 gap-3">
              {settings.jamaat.map((slot) => (
                <AwqatCard key={slot.id} slot={slot} active={slot.name === countdown.name} clock12h={settings.clock12h} />
              ))}
            </div>
            <div className="mt-3 grid grid-cols-6 gap-2.5">
              {settings.solar.map((slot) => {
                const on = solarHighlight === slot.id;
                return (
                  <div
                    key={slot.id}
                    className={`${glassInset} px-2 py-2.5 text-center ${
                      on ? "border-champagne/80 bg-champagne/25" : ""
                    }`}
                  >
                    <p className={`truncate text-[0.65rem] font-semibold uppercase tracking-[0.1em] ${on ? "text-champagne" : "text-white/65"}`}>
                      {slot.label}
                    </p>
                    <p className="tnum mt-1.5 font-serif text-xl leading-none">{displayTime(slot.time, settings.clock12h)}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <section className={`${glass} shrink-0 overflow-hidden px-5 py-3.5`}>
          <div className="flex min-w-0 items-center gap-4">
            <p className="shrink-0 text-xs font-semibold uppercase tracking-[0.2em] text-champagne">Notices</p>
            <div className="h-9 w-px shrink-0 bg-white/25" />
            {messages.length === 0 ? (
              <p className="truncate text-lg text-white/70">No notices right now.</p>
            ) : messages.length === 1 ? (
              <p className="truncate text-lg font-medium text-white/90">{messages[0]}</p>
            ) : (
              <div className="min-w-0 flex-1 overflow-hidden">
                <div className="board-ticker flex w-max gap-10 whitespace-nowrap">
                  {[...messages, ...messages].map((line, index) => (
                    <span key={`${line}-${index}`} className="text-lg font-medium text-white/90">
                      {line}
                      <span className="mx-4 text-champagne/80">·</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-white/55">{settings.location}</p>
      </div>
    </div>
  );
}

function AwqatCard({ slot, active, clock12h }: { slot: JamaatSlot; active: boolean; clock12h: boolean }) {
  const tone = pillTone[slot.id] ?? "bg-primary";
  return (
    <div
      className={`relative flex min-h-0 flex-col items-center justify-center px-3 py-5 text-center ${glassInset} ${
        active ? "border-champagne/90 bg-champagne/25 shadow-[0_0_0_1px_oklch(0.84_0.055_80_/0.55)]" : ""
      }`}
    >
      <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-white ${tone}`}>
        {active ? `Next · ${slot.name}` : slot.name}
      </span>
      <p className="tnum mt-4 font-serif text-5xl leading-none tracking-tight">{displayTime(slot.time, clock12h)}</p>
    </div>
  );
}

export function UltraClearLayout(props: LayoutProps) {
  const { settings, countdown, clock, gregorian, hijri, solarHighlight } = props;
  return (
    <div className="flex h-full min-h-0 flex-col gap-5 bg-[oklch(0.18_0.01_145)] p-8 text-white">
      <BoardMeta masjid={settings.masjid} location={settings.location} logoSrc={settings.logoSrc} gregorian={gregorian} hijri={hijri} clock={clock} invert />
      <div className="grid min-h-0 flex-1 place-items-center rounded-2xl bg-[oklch(0.22_0.012_145)] px-8 py-8 ring-1 ring-[oklch(0.84_0.055_80)/0.35]">
        <CountdownPanel countdown={countdown} tone="gold" />
      </div>
      <JamaatTiles jamaat={settings.jamaat} activeName={countdown.name} variant="led" />
      <SolarGrid solar={settings.solar} highlightId={solarHighlight} columns={6} tone="dark" />
    </div>
  );
}

export function SplitCommandLayout(props: LayoutProps) {
  const { settings, countdown, clock, gregorian, hijri, solarHighlight } = props;
  return (
    <div className="flex h-full min-h-0 flex-col gap-5 bg-[oklch(0.97_0.007_85)] p-8">
      <BoardMeta masjid={settings.masjid} location={settings.location} logoSrc={settings.logoSrc} gregorian={gregorian} hijri={hijri} clock={clock} />
      <div className="grid min-h-0 flex-1 grid-cols-[1.35fr_1fr] gap-4">
        <div className="grid min-h-0 place-items-center rounded-[1.75rem] border border-champagne bg-[oklch(0.92_0.02_145)] px-8 py-8">
          <CountdownPanel countdown={countdown} />
        </div>
        <JamaatStack jamaat={settings.jamaat} activeName={countdown.name} />
      </div>
      <SolarGrid solar={settings.solar} highlightId={solarHighlight} columns={6} />
    </div>
  );
}
