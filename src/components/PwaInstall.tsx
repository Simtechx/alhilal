import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Share, X } from "lucide-react";
import { useAudio } from "@/components/audio-player";
import {
  dismissInstallPrompt,
  isIosDevice,
  isStandaloneDisplay,
  wasInstallDismissed,
  type BeforeInstallPromptEvent,
} from "@/lib/pwa";
import { registerServiceWorker } from "@/lib/pwa-update";

export function PwaInstall() {
  const { current } = useAudio();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ios, setIos] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installing, setInstalling] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setAnchor(document.getElementById("pwa-install-anchor"));
    const query = window.matchMedia("(max-width: 1023px)");
    const apply = () => setNarrow(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    registerServiceWorker();
    if (isStandaloneDisplay() || wasInstallDismissed()) return;

    const onIos = isIosDevice();
    setIos(onIos);

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
      setVisible(true);
      setReady(true);
    };
    const onInstalled = () => {
      setVisible(false);
      setOpen(false);
      setDeferred(null);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    const arm = () => {
      setVisible(true);
      setReady(true);
    };
    const ric = window.requestIdleCallback;
    let idleId: number | undefined;
    let timeoutId: number | undefined;
    if (typeof ric === "function") idleId = ric(arm, { timeout: 4000 });
    else timeoutId = window.setTimeout(arm, 1500);

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      if (idleId != null) window.cancelIdleCallback(idleId);
      if (timeoutId != null) window.clearTimeout(timeoutId);
    };
  }, []);

  if (!ready || !visible) return null;

  const close = (persist = false) => {
    setOpen(false);
    if (persist) {
      dismissInstallPrompt();
      setVisible(false);
    }
  };

  const install = async () => {
    if (!deferred) {
      setOpen(true);
      return;
    }
    setInstalling(true);
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") {
        setVisible(false);
        setOpen(false);
      } else {
        close(true);
      }
    } finally {
      setInstalling(false);
      setDeferred(null);
    }
  };

  const panel = (
    <div className={narrow ? "relative" : `pointer-events-none fixed left-4 z-40 hidden lg:block ${current ? "bottom-28" : "bottom-6"}`}>
      <div className={narrow ? "relative" : "pointer-events-auto relative"}>
        {open ? (
          <div role="dialog" aria-label="Save Masjid Al Hilal" className={`absolute z-50 w-[min(20rem,calc(100vw-2rem))] ${narrow ? "right-0 top-12" : "bottom-16 left-0"}`}>
            <div className="overflow-hidden rounded-3xl border-[0.35mm] border-champagne bg-surface shadow-soft">
              <div className="px-5 pb-5 pt-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img src="/pwa-192.png" alt="Musjid Al Hilal" width={44} height={44} className="h-11 w-11 rounded-2xl border-[0.35mm] border-champagne object-contain bg-white" />
                    <div>
                      <p className="eyebrow">Save app</p>
                      <h2 className="mt-1 font-serif text-2xl text-primary">Al Hilal</h2>
                    </div>
                  </div>
                  <button type="button" aria-label="Close" onClick={() => close(false)} className="grid h-8 w-8 place-items-center rounded-full border-[0.35mm] border-champagne text-muted-foreground">
                    <X size={14} />
                  </button>
                </div>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">Keep salaah times, Jumuah and lectures on your home screen.</p>
                {ios ? (
                  <p className="mt-4 flex items-center gap-1.5 rounded-2xl border border-border bg-background px-3.5 py-3 text-xs leading-5 text-muted-foreground">
                    Tap <Share size={13} className="text-primary" /> Share, then <span className="text-primary">Add to Home Screen</span>.
                  </p>
                ) : !deferred ? (
                  <p className="mt-4 rounded-2xl border border-border bg-background px-3.5 py-3 text-xs leading-5 text-muted-foreground">
                    Open the browser menu and choose <span className="text-primary">Install app</span> or <span className="text-primary">Add to Home screen</span>.
                  </p>
                ) : null}
                <div className="mt-5 flex flex-wrap gap-2">
                  {!ios && deferred ? (
                    <button type="button" onClick={install} disabled={installing} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">
                      <Download size={14} />
                      {installing ? "Saving…" : "Save app"}
                    </button>
                  ) : null}
                  <button type="button" onClick={() => close(true)} className="rounded-full border-[0.35mm] border-champagne px-4 py-2.5 text-sm font-semibold text-primary">
                    Not now
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
        <button
          type="button"
          aria-label={open ? "Close save prompt" : "Save Masjid Al Hilal"}
          aria-expanded={open}
          onClick={() => (open ? close(false) : setOpen(true))}
          className={`grid place-items-center rounded-full border-[0.35mm] border-champagne bg-surface text-primary shadow-soft transition hover:bg-primary hover:text-primary-foreground ${narrow ? "h-10 w-10" : "h-12 w-12"}`}
        >
          {open ? <X size={18} /> : <Download size={18} />}
        </button>
      </div>
    </div>
  );

  if (narrow && anchor) return createPortal(panel, anchor);
  return panel;
}
