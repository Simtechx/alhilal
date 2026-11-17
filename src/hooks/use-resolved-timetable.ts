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
import { prayersFor, resolveTimetable, withFridayEshaLabel } from "@/lib/masjid-data";

/** Live timetable that picks up /board-admin saves in this tab and others. */
export function useResolvedTimetable(date = new Date()) {
  const [store, setStore] = useState<BoardTimesStore>(() => loadBoardTimesStore());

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
