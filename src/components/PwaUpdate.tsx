import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import {
  applyServiceWorkerUpdate,
  checkForServiceWorkerUpdate,
  getPwaUpdateStatus,
  pwaUpdateLabel,
  startPwaUpdatePolling,
  subscribePwaUpdate,
  type PwaUpdateStatus,
} from "@/lib/pwa-update";
import { isStandaloneDisplay } from "@/lib/pwa";

const PULL_THRESHOLD = 72;

/** Theme pill and progress for a service-worker update, with pull-to-refresh in the installed app. */
export function PwaUpdate() {
  const [status, setStatus] = useState<PwaUpdateStatus>(getPwaUpdateStatus);
  const [pull, setPull] = useState(0);
  const [pullArmed, setPullArmed] = useState(false);
  const startY = useRef(0);
  const pulling = useRef(false);
  const armedRef = useRef(false);
  const statusRef = useRef(status);
  statusRef.current = status;

  useEffect(() => subscribePwaUpdate(setStatus), []);
  useEffect(() => startPwaUpdatePolling(), []);

  useEffect(() => {
    if (!isStandaloneDisplay()) return;

    const onStart = (event: TouchEvent) => {
      if (window.scrollY > 0 || statusRef.current === "applying") return;
      const touch = event.touches[0];
      if (!touch) return;
      startY.current = touch.clientY;
      pulling.current = true;
    };

    const onMove = (event: TouchEvent) => {
      if (!pulling.current) return;
      const touch = event.touches[0];
      if (!touch) return;
      const delta = Math.max(0, touch.clientY - startY.current);
      if (delta <= 0 || window.scrollY > 0) {
        pulling.current = delta <= 0 ? pulling.current : false;
        setPull(0);
        armedRef.current = false;
        setPullArmed(false);
        return;
      }
      const next = Math.min(delta * 0.45, 110);
      const armed = next >= PULL_THRESHOLD;
      setPull(next);
      armedRef.current = armed;
      setPullArmed(armed);
      if (next > 12) event.preventDefault();
    };

    const onEnd = async () => {
      if (!pulling.current) return;
      const shouldRefresh = armedRef.current;
      pulling.current = false;
      armedRef.current = false;
      setPullArmed(false);
      setPull(0);
      if (!shouldRefresh) return;
      const found = await checkForServiceWorkerUpdate();
      if (found || getPwaUpdateStatus() === "ready") {
        applyServiceWorkerUpdate();
        return;
      }
      window.location.reload();
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  const busy = status === "checking" || status === "downloading" || status === "applying";
  const showBanner = status !== "idle" || pull > 8;
  const label = pull > 8 ? (pullArmed ? "Release to update" : "Pull to refresh") : pwaUpdateLabel(status);

  if (!showBanner) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-[4.75rem] z-[60] flex flex-col items-center"
      style={pull > 0 ? { paddingTop: Math.max(pull - 28, 0) } : undefined}
      aria-live="polite"
    >
      <div className="pointer-events-auto mx-auto mt-1 flex max-w-[min(24rem,calc(100vw-1.5rem))] items-center gap-2 rounded-full border-[0.35mm] border-champagne bg-surface/95 px-3 py-1.5 text-xs text-primary shadow-soft backdrop-blur-md">
        <span className={`relative grid h-6 w-6 place-items-center rounded-full ${status === "ready" ? "bg-primary text-primary-foreground" : "bg-secondary text-primary"}`}>
          <RefreshCw size={13} className={busy || pullArmed ? "animate-spin" : ""} />
          {status === "ready" ? <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-champagne ring-2 ring-surface" /> : null}
        </span>
        <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
        {status === "ready" ? (
          <button type="button" onClick={() => applyServiceWorkerUpdate()} className="shrink-0 rounded-full bg-primary px-2.5 py-1 text-[0.7rem] font-semibold text-primary-foreground">
            Update
          </button>
        ) : null}
      </div>
      {(status !== "idle" || pull > 8) && (
        <div className="mt-2 h-1 w-[min(12rem,40vw)] overflow-hidden rounded-full bg-border/80">
          <span className={`block h-full rounded-full bg-primary ${status === "ready" || pullArmed ? "w-full" : "w-1/3 pwa-glide"}`} />
        </div>
      )}
    </div>
  );
}
