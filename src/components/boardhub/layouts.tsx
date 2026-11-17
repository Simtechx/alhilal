import type { BoardHubSettings, CountdownState } from "@/lib/boardhub";
import { BoardMeta, CountdownPanel, JamaatStack, JamaatTiles, SolarGrid } from "./shared";

type LayoutProps = {
  settings: BoardHubSettings;
  countdown: CountdownState;
  clock: string;
  gregorian: string;
  hijri: string;
  solarHighlight: string | null;
};

export function SmartFocusLayout(props: LayoutProps) {
  const { settings, countdown, clock, gregorian, hijri, solarHighlight } = props;
  return (
    <div className="flex h-full min-h-0 flex-col gap-3 bg-[oklch(0.97_0.007_85)] p-4 sm:gap-4 sm:p-6">
      <BoardMeta masjid={settings.masjid} location={settings.location} logoSrc={settings.logoSrc} gregorian={gregorian} hijri={hijri} clock={clock} />
      <div className="grid min-h-0 flex-1 place-items-center rounded-[1.75rem] border border-champagne bg-[oklch(0.94_0.012_145)] px-4 py-6">
        <CountdownPanel countdown={countdown} />
      </div>
      <JamaatTiles jamaat={settings.jamaat} activeName={countdown.name} variant="olive" />
      <SolarGrid solar={settings.solar} highlightId={solarHighlight} columns={3} />
    </div>
  );
}

export function PanoramicLayout(props: LayoutProps) {
  const { settings, countdown, clock, gregorian, hijri, solarHighlight } = props;
  return (
    <div className="flex h-full min-h-0 flex-col gap-3 bg-[oklch(0.97_0.007_85)] p-4 sm:gap-3 sm:p-5">
      <div className="relative min-h-0 flex-[0.9] overflow-hidden rounded-[1.5rem] border border-champagne">
        <img src={settings.backgroundSrc} alt="" className="absolute inset-0 h-full w-full object-cover object-[68%_28%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.22_0.045_175)/0.72] via-transparent to-[oklch(0.22_0.045_175)/0.25]" />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
          <BoardMeta masjid={settings.masjid} location={settings.location} logoSrc={settings.logoSrc} gregorian={gregorian} hijri={hijri} clock={clock} invert />
        </div>
      </div>
      <div className="rounded-[1.5rem] border border-champagne bg-primary px-4 py-4 text-primary-foreground sm:px-6">
        <CountdownPanel countdown={countdown} tone="dark" />
      </div>
      <JamaatTiles jamaat={settings.jamaat} activeName={countdown.name} />
      <SolarGrid solar={settings.solar} highlightId={solarHighlight} columns={6} />
    </div>
  );
}

export function UltraClearLayout(props: LayoutProps) {
  const { settings, countdown, clock, gregorian, hijri, solarHighlight } = props;
  return (
    <div className="flex h-full min-h-0 flex-col gap-3 bg-[oklch(0.18_0.01_145)] p-4 text-white sm:gap-4 sm:p-6">
      <BoardMeta masjid={settings.masjid} location={settings.location} logoSrc={settings.logoSrc} gregorian={gregorian} hijri={hijri} clock={clock} invert />
      <div className="grid min-h-0 flex-1 place-items-center rounded-2xl bg-[oklch(0.22_0.012_145)] px-4 py-5 ring-1 ring-[oklch(0.84_0.055_80)/0.35]">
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
    <div className="flex h-full min-h-0 flex-col gap-3 bg-[oklch(0.97_0.007_85)] p-4 sm:gap-4 sm:p-5">
      <BoardMeta masjid={settings.masjid} location={settings.location} logoSrc={settings.logoSrc} gregorian={gregorian} hijri={hijri} clock={clock} />
      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[1.35fr_1fr]">
        <div className="grid min-h-0 place-items-center rounded-[1.75rem] border border-champagne bg-[oklch(0.92_0.02_145)] px-4 py-5">
          <CountdownPanel countdown={countdown} />
        </div>
        <JamaatStack jamaat={settings.jamaat} activeName={countdown.name} />
      </div>
      <SolarGrid solar={settings.solar} highlightId={solarHighlight} columns={6} />
    </div>
  );
}
