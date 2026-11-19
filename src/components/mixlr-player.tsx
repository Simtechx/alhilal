import { useEffect, useRef, useState } from "react";
import { ExternalLink, Pause, Play, Radio } from "lucide-react";
import { liveBars } from "@/lib/live-bars";
import { links } from "@/lib/masjid-data";

/* 1. Types */
type MixlrUser = {
  is_live?: boolean;
  broadcast_ids?: string[];
};

/* 2. Compact player (< sm) */
/** Compact Mixlr control for narrow phones; wider screens keep the official embed. */
export function MixlrPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [stream, setStream] = useState<string | null>(null);
  const [onAir, setOnAir] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      try {
        const response = await fetch(`https://api.mixlr.com/users/${links.liveMixlrUser}`);
        if (!response.ok) return;
        const data = (await response.json()) as MixlrUser;
        if (cancelled) return;
        const id = data.broadcast_ids?.[0];
        const live = Boolean(data.is_live && id);
        setOnAir(live);
        setStream(live && id ? `https://listen.mixlr.com/${id}` : null);
        if (!live) {
          setPlaying(false);
          audioRef.current?.pause();
        }
      } catch {
        /* Open Mixlr link under the player remains the fallback. */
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
      if (!stream) {
        setFailed(true);
        return;
      }
      setFailed(false);
      void audio.play().catch(() => setFailed(true));
    } else {
      audio.pause();
    }
  }

  const live = !failed && (onAir || playing);
  const status = failed ? "Unavailable" : live ? "On air" : "Off-air";

  return (
    <div className="relative flex h-[11.5rem] min-w-0 flex-col overflow-hidden rounded-2xl bg-white text-neutral-900">
      <div className="flex min-h-0 min-w-0 flex-1 items-center gap-3 px-3">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-neutral-200 bg-primary text-primary-foreground">
          <Radio size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold tracking-wide">IHILAL</p>
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-neutral-500">Mixlr</p>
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
      <div className="flex h-12 min-w-0 items-center gap-2 bg-neutral-200 px-3">
        <button type="button" onClick={toggle} aria-label={playing ? "Pause Mixlr" : "Play Mixlr"} className="grid h-8 w-8 shrink-0 place-items-center text-neutral-800">
          {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
        </button>
        <div className="flex h-7 min-w-0 flex-1 items-end justify-center gap-0.5 overflow-hidden" aria-hidden>
          {liveBars.map((height, index) => (
            <span
              key={index}
              className={`w-1 shrink-0 origin-bottom rounded-sm ${index >= 14 ? "hidden" : ""} ${playing ? "bg-[oklch(0.45_0.11_160)] motion-safe:animate-[equalize_1s_ease-in-out_infinite]" : "bg-neutral-400"}`}
              style={{ height, animationDelay: playing ? `${(index % 7) * 90}ms` : undefined }}
            />
          ))}
        </div>
        <a href={links.live} target="_blank" rel="noreferrer" aria-label="Open Mixlr" className="grid h-8 w-8 shrink-0 place-items-center text-neutral-700">
          <ExternalLink size={16} />
        </a>
      </div>
      <audio
        key={stream ?? "idle"}
        ref={audioRef}
        src={stream ?? undefined}
        preload="none"
        playsInline
        className="pointer-events-none absolute h-px w-px opacity-0"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          if (stream) setFailed(true);
        }}
      />
    </div>
  );
}

/* 3. Responsive embed wrapper — mount only one player (no hidden polling). */
/** Official Mixlr embed from sm up; compact live player on very small phones. */
export function MixlrEmbed({ lazy = false }: { lazy?: boolean }) {
  // Sync on first client paint — avoids empty shell → player bump.
  const [wide, setWide] = useState(() =>
    typeof window === "undefined" ? true : window.matchMedia("(min-width: 640px)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  if (wide) {
    return (
      <div className="min-w-0 overflow-hidden rounded-2xl bg-white">
        <iframe
          src={links.liveEmbed}
          title="Masjid Al Hilal on Mixlr"
          className="block h-48 w-full max-w-full border-0 bg-white"
          loading={lazy ? "lazy" : undefined}
          allow="autoplay"
        />
      </div>
    );
  }

  return <MixlrPlayer />;
}
