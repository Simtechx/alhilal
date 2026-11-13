import { useEffect, useRef, useState } from "react";
import { ExternalLink, Pause, Play, Radio } from "lucide-react";
import { liveBars } from "@/lib/live-bars";
import { links } from "@/lib/masjid-data";

/* 1. Types + stream helpers */
type StreamSource = { src: string; type: string };

type IceSource = {
  listenurl?: string;
  stream_start?: string | null;
  server_type?: string;
};

const directStreams: StreamSource[] = links.liveMasjidStreams.map((stream) => ({ ...stream }));

/** Same mount matching as the LiveMasjid page: basename, extension stripped. */
function mountName(listenurl: string): string {
  const base = listenurl.split("/").pop() ?? "";
  const dot = base.lastIndexOf(".");
  return (dot === -1 ? base : base.slice(0, dot)).toLowerCase();
}

function relayHost(streamStart: string): string {
  const started = new Date(streamStart.replace(":", " "));
  const seconds = (Date.now() - started.getTime()) / 1000;
  if (!Number.isNaN(seconds) && seconds < 60) return "livemasjid.com";
  return "relay.livemasjid.com";
}

function mediaType(serverType: string): string {
  const type = serverType.toLowerCase();
  if (type.includes("mpeg")) return "audio/mpeg";
  if (type.includes("ogg")) return "audio/ogg";
  return "";
}

function sourcesForMount(data: unknown): StreamSource[] {
  const source = (data as { icestats?: { source?: IceSource | IceSource[] } })?.icestats?.source;
  const list = !source ? [] : Array.isArray(source) ? source : [source];
  const mount = links.liveMasjidMount.toLowerCase();
  const found: StreamSource[] = [];

  for (const entry of list) {
    if (!entry.listenurl || !entry.stream_start || !entry.server_type) continue;
    const name = entry.listenurl.split("/").pop();
    if (!name || mountName(entry.listenurl) !== mount) continue;
    const type = mediaType(entry.server_type);
    if (!type) continue;
    found.push({ src: `https://${relayHost(entry.stream_start)}:8443/${name}`, type });
  }

  return found;
}

/* 2. Player */
export function LiveMasjidPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [sources, setSources] = useState<StreamSource[]>(directStreams);
  const [onAir, setOnAir] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      try {
        const response = await fetch(links.liveMasjidStatus);
        if (!response.ok) return;
        const next = sourcesForMount(await response.json());
        if (cancelled) return;
        setOnAir(next.length > 0);
        if (next.length === 0) return;
        setSources((current) => {
          const same = current.length === next.length && current.every((item, index) => item.src === next[index]?.src && item.type === next[index]?.type);
          return same ? current : next;
        });
      } catch {
        // Keep the direct stream URLs. The Open LiveMasjid link under the player is the fallback.
      }
    }

    void refresh();
    const id = window.setInterval(() => void refresh(), 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      setFailed(false);
      void audio.play().catch(() => setFailed(true));
    } else {
      audio.pause();
    }
  }

  const live = !failed && (onAir || playing);
  const status = failed ? "Unavailable" : live ? "On air" : "Off-air";

  return (
    <div className="relative flex h-[11.5rem] min-w-0 flex-col overflow-hidden rounded-2xl bg-white text-neutral-900 sm:h-48">
      <div className="flex min-h-0 min-w-0 flex-1 items-center gap-3 px-3 sm:gap-4 sm:px-4">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-neutral-200 bg-primary text-primary-foreground sm:h-16 sm:w-16">
          <Radio size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold tracking-wide sm:text-lg">IHILAL</p>
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-neutral-500">LiveMasjid</p>
          <p className="mt-1.5">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-white ${live ? "bg-[oklch(0.45_0.11_160)]" : "bg-neutral-400"}`}>
              <span className="relative flex h-1.5 w-1.5">
                {live && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-70" />}
                <span className={`relative h-1.5 w-1.5 rounded-full ${live ? "bg-white" : "bg-neutral-200"}`} />
              </span>
              {status}
            </span>
          </p>
        </div>
      </div>
      <div className="flex h-12 min-w-0 items-center gap-2 bg-neutral-200 px-3 sm:gap-3 sm:px-4">
        <button type="button" onClick={toggle} aria-label={playing ? "Pause LiveMasjid" : "Play LiveMasjid"} className="grid h-8 w-8 shrink-0 place-items-center text-neutral-800">
          {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
        </button>
        <div className="flex h-7 min-w-0 flex-1 items-end justify-center gap-0.5 overflow-hidden" aria-hidden>
          {liveBars.map((height, index) => (
            <span key={index} className={`w-1 shrink-0 origin-bottom rounded-sm ${index >= 14 ? "hidden sm:block" : ""} ${playing ? "bg-[oklch(0.45_0.11_160)] motion-safe:animate-[equalize_1s_ease-in-out_infinite]" : "bg-neutral-400"}`} style={{ height, animationDelay: playing ? `${(index % 7) * 90}ms` : undefined }} />
          ))}
        </div>
        <a href={links.liveMasjid} target="_blank" rel="noreferrer" aria-label="Open LiveMasjid" className="grid h-8 w-8 shrink-0 place-items-center text-neutral-700">
          <ExternalLink size={16} />
        </a>
      </div>
      <audio
        key={sources.map((source) => source.src).join("|")}
        ref={audioRef}
        preload="none"
        playsInline
        className="pointer-events-none absolute h-px w-px opacity-0"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setFailed(true);
        }}
      >
        {sources.map((source) => (
          <source key={source.src} src={source.src} type={source.type} />
        ))}
      </audio>
    </div>
  );
}
