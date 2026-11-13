import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { Pause, Play, X } from "lucide-react";
import type { Recording } from "@/lib/masjid-data";

type Ctx = { current: Recording | null; playing: boolean; play: (recording: Recording) => void; toggle: () => void };
const AudioCtx = createContext<Ctx | null>(null);
export const useAudio = () => useContext(AudioCtx)!;

export function AudioProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [current, setCurrent] = useState<Recording | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  const toggle = useCallback(() => {
    const audio = ref.current;
    if (!audio) return;
    if (audio.paused) void audio.play().catch(() => setError(true));
    else audio.pause();
  }, []);

  const play = useCallback((recording: Recording) => {
    const audio = ref.current;
    if (audio && current?.id === recording.id) {
      toggle();
      return;
    }
    setCurrent(recording);
    setError(false);
    queueMicrotask(() => ref.current?.play().catch(() => setError(true)));
  }, [current?.id, toggle]);

  const close = useCallback(() => {
    ref.current?.pause();
    setCurrent(null);
  }, []);

  const value = useMemo(() => ({ current, playing, play, toggle }), [current, playing, play, toggle]);

  return (
    <AudioCtx.Provider value={value}>
      {children}
      <audio
        ref={ref}
        src={current?.url}
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setError(true)}
      />
      {current && <PlayerDock audioRef={ref} title={current.title} speaker={error ? "Couldn't play this recording." : current.speaker} playing={playing} toggle={toggle} close={close} />}
    </AudioCtx.Provider>
  );
}

function PlayerDock({ audioRef, title, speaker, playing, toggle, close }: {
  audioRef: RefObject<HTMLAudioElement | null>;
  title: string;
  speaker: string;
  playing: boolean;
  toggle: () => void;
  close: () => void;
}) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
    audio.addEventListener("timeupdate", onTime);
    return () => audio.removeEventListener("timeupdate", onTime);
  }, [audioRef, title]);

  return (
    <div className="fixed inset-x-3 bottom-20 z-40 md:bottom-4 md:left-1/2 md:w-[560px] md:-translate-x-1/2">
      <div className="glass rounded-2xl px-4 py-3 shadow-lg">
        <div className="flex items-center gap-3">
          <button onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{title}</p>
            <p className="truncate text-xs text-muted-foreground">{speaker}</p>
          </div>
          <button onClick={close} aria-label="Close player" className="text-muted-foreground"><X size={18} /></button>
        </div>
        <input type="range" min={0} max={1} step={0.001} value={progress} aria-label="Seek"
          onChange={(event) => { const audio = audioRef.current; if (audio?.duration) audio.currentTime = Number(event.target.value) * audio.duration; }}
          className="mt-2 h-1 w-full accent-[var(--teal)]" />
      </div>
    </div>
  );
}
