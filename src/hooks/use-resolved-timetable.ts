import { useEffect, useState } from "react";
import {
  JAMAAT_OVERRIDE_EVENT,
  JAMAAT_OVERRIDE_KEY,
  JAMAAT_OVERRIDE_KEY_LEGACY,
  effectiveOverrides,
  isDurbanFriday,
  isFridayEshaSkipped,
  loadBoardTimesStore,
  scheduleNotices,
  type BoardTimesStore,
} from "@/lib/jamaat-overrides";
import { dbnTimesReady, ensureDbnTimes } from "@/lib/dbn-times";
import { prayersFor, resolveTimetable, withFridayEshaLabel } from "@/lib/resolve-timetable";

/** Live timetable that picks up /board-admin saves in this tab and others. */
export function useResolvedTimetable(date = new Date(), options?: { eagerDbn?: boolean }) {
  const eagerDbn = options?.eagerDbn ?? false;
  const [store, setStore] = useState<BoardTimesStore>(() => loadBoardTimesStore());
  const [dbnTick, setDbnTick] = useState(0);

  useEffect(() => {
    const refresh = () => setStore(loadBoardTimesStore());
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === JAMAAT_OVERRIDE_KEY || event.key === JAMAAT_OVERRIDE_KEY_LEGACY) refresh();
    };
    window.addEventListener(JAMAAT_OVERRIDE_EVENT, refresh);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(JAMAAT_OVERRIDE_EVENT, refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    if (dbnTimesReady()) return;
    let cancelled = false;
    const arm = () => {
      void ensureDbnTimes()
        .then(() => {
          if (!cancelled) setDbnTick((n) => n + 1);
        })
        .catch(() => undefined);
    };
    // Board/TV: load immediately. Public pages: idle so first paint stays light.
    if (eagerDbn) {
      arm();
      return () => {
        cancelled = true;
      };
    }
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(arm, { timeout: 1200 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const id = window.setTimeout(arm, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [eagerDbn]);

  // dbnTick forces a re-resolve once the perpetual table chunk lands.
  void dbnTick;

  const overrides = effectiveOverrides(store, date);
  const fridayEshaActive = isDurbanFriday(date) && !isFridayEshaSkipped(store, date);
  const prayers = withFridayEshaLabel(prayersFor(date, overrides), fridayEshaActive);
  const resolved = resolveTimetable(date, overrides);
  return {
    store,
    overrides,
    fridayEshaActive,
    notices: scheduleNotices(store, date),
    resolved: {
      ...resolved,
      prayers: withFridayEshaLabel(resolved.prayers, fridayEshaActive),
    },
    prayers,
  };
}
