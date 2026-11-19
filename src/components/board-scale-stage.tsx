import { useEffect, useRef, useState, type ReactNode } from "react";

/** Design canvas for TV boards — everything inside scales as one unit. */
export const BOARD_STAGE_W = 1920;
export const BOARD_STAGE_H = 1080;

/**
 * Fits a fixed 1920×1080 board into its parent so panels, gaps, and type
 * shrink together (not text-only clamps against fixed block sizes).
 */
export function BoardScaleStage({ children, className = "" }: { children: ReactNode; className?: string }) {
  const shellRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    const update = () => {
      const w = shell.clientWidth;
      const h = shell.clientHeight;
      if (w < 1 || h < 1) return;
      setScale(Math.min(w / BOARD_STAGE_W, h / BOARD_STAGE_H));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(shell);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div ref={shellRef} className={`relative h-full w-full overflow-hidden ${className}`}>
      <div
        className="absolute left-1/2 top-1/2 will-change-transform"
        style={{
          width: BOARD_STAGE_W,
          height: BOARD_STAGE_H,
          transform: `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: "center center",
        }}
      >
        {children}
      </div>
    </div>
  );
}
