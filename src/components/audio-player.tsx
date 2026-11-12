import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { Pause, Play, X } from "lucide-react";
import type { Recording } from "@/lib/masjid-data";

type Ctx = { current: Recording | null; playing: boolean; play: (r: Recording) => void; toggle: () => void };
const AudioCtx = createContext<Ctx | null>(null);
export const useAudio = () => useContext(AudioCtx)!;

export function AudioProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [current, setCurrent] = useState<Recording | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(false);

  const play = (r: Recording) => {
    if (current?.id === r.id) return toggle();
    setCurrent(r); setError(false);
    queueMicrotask(() => ref.current?.play().catch(() => setError(true)));
  };
  const toggle = () => { const a = ref.current; if (!a) return; a.paused ? a.play().catch(() => setError(true)) : a.pause(); };

  return (
    <AudioCtx.Provider value={{ current, playing, play, toggle }}>
      {children}
      <audio ref={ref} src={current?.url} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => setError(true)}
        onTimeUpdate={(e) => { const a = e.currentTarget; setProgress(a.duration ? a.currentTime / a.duration : 0); }} />
      {current && (
        <div className="fixed inset-x-3 bottom-20 z-40 md:bottom-4 md:left-1/2 md:w-[560px] md:-translate-x-1/2">
          <div className="glass rounded-2xl px-4 py-3 shadow-lg">
            <div className="flex items-center gap-3">
              <button onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{current.title}</p>
                <p className="truncate text-xs text-muted-foreground">{error ? "Couldn't play this recording." : current.speaker}</p>
              </div>
              <button onClick={() => { ref.current?.pause(); setCurrent(null); }} aria-label="Close player" className="text-muted-foreground"><X size={18} /></button>
            </div>
            <input type="range" min={0} max={1} step={0.001} value={progress} aria-label="Seek"
              onChange={(e) => { const a = ref.current; if (a?.duration) a.currentTime = Number(e.target.value) * a.duration; }}
              className="mt-2 h-1 w-full accent-[var(--teal)]" />
          </div>
        </div>
      )}
    </AudioCtx.Provider>
  );
}
