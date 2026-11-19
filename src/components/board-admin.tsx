import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarPlus, Lock, LogOut, Save, Trash2 } from "lucide-react";
import { BoardAdminLogin } from "@/components/board-admin-login";
import { revokeAccess, useAccessUnlocked } from "@/lib/board-access";
import { ensureDbnTimes } from "@/lib/dbn-times";
import {
  FIXED_ZUHR,
  FRIDAY_ESHA_EXTRA_MIN,
  SALAAH_LABEL,
  SCHEDULE_STEP_MINUTES,
  addMinutesHm,
  baselineForSchedule,
  durbanWeekId,
  effectiveOverrides,
  emptyBoardTimesStore,
  formatChangeDate,
  isFridayEshaSkipped,
  loadBoardTimesStore,
  newScheduleId,
  saveBoardTimesStore,
  scheduleNotices,
  scheduleWindow,
  validateScheduledChange,
  type BoardTimesStore,
  type EditableSalaah,
  type JamaatOverrides,
  type ScheduledChange,
} from "@/lib/jamaat-overrides";
import { resolveTimetable } from "@/lib/resolve-timetable";

const inputClass =
  "w-full rounded-xl border border-border bg-background px-3 py-2.5 font-serif text-xl text-primary outline-none focus:border-champagne";

function draftFromStore(store: BoardTimesStore, salaah: EditableSalaah = "asr"): Omit<ScheduledChange, "id"> {
  const base = baselineForSchedule(store, salaah, "9999-12-31");
  return {
    salaah,
    fromDate: new Date().toISOString().slice(0, 10),
    jamaat: base.jamaat,
    azaan: base.azaan ?? base.jamaat,
  };
}

export function BoardAdmin() {
  const unlocked = useAccessUnlocked();
  if (!unlocked) return <BoardAdminLogin onUnlocked={() => undefined} />;
  return <BoardAdminPanel />;
}

function BoardAdminPanel() {
  const [store, setStore] = useState<BoardTimesStore>(() => loadBoardTimesStore());
  const [draftChange, setDraftChange] = useState(() => draftFromStore(loadBoardTimesStore()));
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [dbnTick, setDbnTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void ensureDbnTimes()
      .then(() => {
        if (!cancelled) setDbnTick((n) => n + 1);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  void dbnTick;
  const live = effectiveOverrides(store);
  const resolved = resolveTimetable(new Date(), live);
  const previewNotices = scheduleNotices(store);
  const draftBase = baselineForSchedule(store, draftChange.salaah, draftChange.fromDate);
  const jamaatWindow = scheduleWindow(draftBase.jamaat);
  const azaanWindow = scheduleWindow(draftBase.azaan ?? draftBase.jamaat);

  function setSlot(key: keyof JamaatOverrides, field: "jamaat" | "azaan", value: string) {
    setStore((prev) => ({
      ...prev,
      overrides: {
        ...prev.overrides,
        [key]: { ...prev.overrides[key], [field]: value },
      },
    }));
  }

  function onSave() {
    for (const change of store.schedules) {
      const check = validateScheduledChange(store, change, change.id);
      if (!check.ok) {
        setScheduleError(check.message);
        return;
      }
    }
    const next = saveBoardTimesStore(store);
    setStore(next);
    setScheduleError(null);
    setSavedAt(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
  }

  function onReset() {
    const next = saveBoardTimesStore(emptyBoardTimesStore());
    setStore(next);
    setSavedAt("reset");
  }

  function addSchedule() {
    const check = validateScheduledChange(store, draftChange);
    if (!check.ok) {
      setScheduleError(check.message);
      return;
    }
    const row: ScheduledChange = {
      id: newScheduleId(),
      salaah: draftChange.salaah,
      fromDate: draftChange.fromDate,
      jamaat: draftChange.jamaat,
      azaan: draftChange.azaan,
    };
    setStore((prev) => {
      const next = { ...prev, schedules: [...prev.schedules, row] };
      setDraftChange(draftFromStore(next, draftChange.salaah));
      return next;
    });
    setScheduleError(null);
  }

  function removeSchedule(id: string) {
    setStore((prev) => ({ ...prev, schedules: prev.schedules.filter((item) => item.id !== id) }));
    setScheduleError(null);
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Private URL</p>
          <h1 className="mt-2 font-serif text-4xl text-primary">Board times admin</h1>
          <p className="mt-3 max-w-xl text-sm text-muted-foreground">
            Set current Fajr, Asr and Esha below. Schedule a change date so times and the board message switch automatically on that day.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/board" className="text-sm font-semibold text-primary hover:underline">
            Open live board →
          </Link>
          <button
            type="button"
            onClick={() => revokeAccess()}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-primary"
          >
            <LogOut size={13} /> Lock
          </button>
        </div>
      </div>

      <section className="mt-8 rounded-[1.75rem] border border-champagne bg-[oklch(0.945_0.006_100)] p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Lock size={14} className="text-champagne" />
          <p className="eyebrow">Current Jamaat</p>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {(
            [
              ["fajr", "Fajr"],
              ["asr", "Asr"],
              ["esha", "Esha"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="rounded-2xl border border-border bg-background p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
              <label className="mt-3 block text-xs text-muted-foreground">
                Jamaat
                <input
                  className={`${inputClass} mt-1`}
                  type="time"
                  value={store.overrides[key].jamaat}
                  onChange={(e) => setSlot(key, "jamaat", e.target.value)}
                />
              </label>
              <label className="mt-3 block text-xs text-muted-foreground">
                Azaan
                <input
                  className={`${inputClass} mt-1`}
                  type="time"
                  value={store.overrides[key].azaan ?? ""}
                  onChange={(e) => setSlot(key, "azaan", e.target.value)}
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-[1.75rem] border border-champagne bg-background p-5 sm:p-6">
        <p className="eyebrow">Friday Esha</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Friday Esha only: {FRIDAY_ESHA_EXTRA_MIN} mins after normal Esha time.
          {store.overrides.esha.jamaat && (
            <>
              {" "}
              This week that would be{" "}
              <span className="tnum font-semibold text-primary">
                {addMinutesHm(store.overrides.esha.jamaat, FRIDAY_ESHA_EXTRA_MIN)}
              </span>
              .
            </>
          )}
        </p>
        <label className="mt-4 flex items-start gap-3 rounded-2xl border border-border bg-[oklch(0.97_0.007_85)] px-4 py-3 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={isFridayEshaSkipped(store)}
            onChange={(e) =>
              setStore((prev) => ({
                ...prev,
                fridayEshaSkipWeek: e.target.checked ? durbanWeekId() : null,
              }))
            }
          />
          <span>
            <span className="font-semibold text-primary">Not this week</span>
            <span className="mt-0.5 block text-muted-foreground">
              Keep Esha at the normal time for this week’s Friday (no +{FRIDAY_ESHA_EXTRA_MIN} min). Clears automatically next week.
            </span>
          </span>
        </label>
      </section>

      <section className="mt-6 rounded-[1.75rem] border border-champagne bg-background p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <CalendarPlus size={14} className="text-champagne" />
          <p className="eyebrow">Scheduled changes</p>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Add as many dated changes as you need. Each step may only move Azaan/Jamaat by ±{SCHEDULE_STEP_MINUTES} minutes from the previous time — bigger jumps are blocked.
        </p>

        <div className="mt-5 grid gap-3 rounded-2xl border border-border bg-[oklch(0.97_0.007_85)] p-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block text-xs text-muted-foreground lg:col-span-1">
            Salaah
            <select
              className={`${inputClass} mt-1 text-base`}
              value={draftChange.salaah}
              onChange={(e) => {
                const salaah = e.target.value as EditableSalaah;
                const base = baselineForSchedule(store, salaah, draftChange.fromDate);
                setDraftChange((prev) => ({
                  ...prev,
                  salaah,
                  jamaat: base.jamaat,
                  azaan: base.azaan ?? base.jamaat,
                }));
                setScheduleError(null);
              }}
            >
              <option value="fajr">Fajr</option>
              <option value="asr">Asr</option>
              <option value="esha">Esha</option>
            </select>
          </label>
          <label className="block text-xs text-muted-foreground">
            From date
            <input
              className={`${inputClass} mt-1 text-base`}
              type="date"
              value={draftChange.fromDate}
              onChange={(e) => {
                const fromDate = e.target.value;
                const base = baselineForSchedule(store, draftChange.salaah, fromDate);
                setDraftChange((prev) => ({
                  ...prev,
                  fromDate,
                  jamaat: base.jamaat,
                  azaan: base.azaan ?? base.jamaat,
                }));
                setScheduleError(null);
              }}
            />
          </label>
          <label className="block text-xs text-muted-foreground">
            Azaan (±{SCHEDULE_STEP_MINUTES}m · {azaanWindow.min}–{azaanWindow.max})
            <input
              className={`${inputClass} mt-1 text-base`}
              type="time"
              min={azaanWindow.min}
              max={azaanWindow.max}
              step={60}
              value={draftChange.azaan ?? ""}
              onChange={(e) => {
                setDraftChange((prev) => ({ ...prev, azaan: e.target.value }));
                setScheduleError(null);
              }}
            />
          </label>
          <label className="block text-xs text-muted-foreground">
            Jamaat (±{SCHEDULE_STEP_MINUTES}m · {jamaatWindow.min}–{jamaatWindow.max})
            <input
              className={`${inputClass} mt-1 text-base`}
              type="time"
              min={jamaatWindow.min}
              max={jamaatWindow.max}
              step={60}
              value={draftChange.jamaat}
              onChange={(e) => {
                setDraftChange((prev) => ({ ...prev, jamaat: e.target.value }));
                setScheduleError(null);
              }}
            />
          </label>
          <div className="flex items-end">
            <button
              type="button"
              onClick={addSchedule}
              className="w-full rounded-full border border-primary/25 px-4 py-2.5 text-sm font-semibold text-primary"
            >
              Add change
            </button>
          </div>
        </div>
        {scheduleError && (
          <p className="mt-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {scheduleError}
          </p>
        )}

        <div className="mt-4 space-y-2">
          {store.schedules.length === 0 && (
            <p className="rounded-2xl border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">No scheduled changes yet.</p>
          )}
          {store.schedules.map((change) => (
            <div key={change.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-[oklch(0.945_0.006_100)] px-4 py-3">
              <div>
                <p className="font-serif text-lg text-primary">
                  {SALAAH_LABEL[change.salaah]} · from {formatChangeDate(change.fromDate)}
                </p>
                <p className="tnum text-sm text-muted-foreground">
                  Azaan {change.azaan ?? "—"} · Jamaat {change.jamaat}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeSchedule(change.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-primary"
              >
                <Trash2 size={13} /> Remove
              </button>
            </div>
          ))}
        </div>

        {previewNotices.length > 0 && (
          <div className="mt-5 rounded-2xl bg-primary px-4 py-4 text-primary-foreground">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-champagne">Board message preview</p>
            {previewNotices.map((notice) => (
              <p key={notice.id} className="mt-2 font-serif text-lg leading-snug sm:text-xl">
                {notice.description}
              </p>
            ))}
          </div>
        )}
      </section>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          <Save size={15} /> Save to board
        </button>
        <button
          type="button"
          onClick={onReset}
          className="rounded-full border border-primary/25 px-5 py-2.5 text-sm font-semibold text-primary"
        >
          Reset all
        </button>
        {savedAt && <p className="self-center text-xs text-muted-foreground">Saved {savedAt === "reset" ? "(defaults)" : `at ${savedAt}`}</p>}
      </div>

      <section className="mt-6 rounded-[1.75rem] border border-border bg-surface p-4 text-center sm:p-6">
        <p className="eyebrow">Static Today · {resolved.dayKey}</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          From the Durban times JSON — display only.
        </p>
        <div className="mt-4 overflow-hidden rounded-2xl border border-dashed border-champagne/70 bg-[oklch(0.97_0.007_85)] sm:border-0 sm:bg-transparent">
          <div className="divide-y divide-border/70 sm:grid sm:grid-cols-4 sm:gap-3 sm:divide-y-0">
            {staticRows(resolved).map((item) => (
              <FrozenTile key={item.label} label={item.label} time={item.time} note={item.note} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function staticRows(resolved: ReturnType<typeof resolveTimetable>) {
  const maghrib = resolved.prayers.find((p) => p.name === "Maghrib")?.jamaat ?? "—";
  const extras = resolved.frozen.filter((item) => item.label !== "Zuhr Jamaat (fixed)" && item.label !== "Maghrib / Iftar");
  const shortLabel = (label: string) => {
    if (label.startsWith("Subha Sadiq")) return "Subha Sadiq";
    if (label.startsWith("Sunset")) return "Sunset";
    if (label === "Sehri ends") return "Sehri ends";
    return label;
  };
  return [
    { label: "Zuhr", time: FIXED_ZUHR.jamaat, note: "Fixed" },
    { label: "Maghrib / Iftar", time: maghrib, note: "DBN" },
    ...extras.map((item) => ({ label: shortLabel(item.label), time: item.time, note: undefined as string | undefined })),
  ];
}

function FrozenTile({ label, time, note }: { label: string; time: string; note?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-left sm:flex-col sm:items-center sm:justify-center sm:rounded-2xl sm:border sm:border-dashed sm:border-champagne/70 sm:bg-[oklch(0.97_0.007_85)] sm:px-3 sm:py-3 sm:text-center">
      <div className="min-w-0 sm:w-full">
        <p className="truncate text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
        {note && <p className="text-[0.6rem] text-muted-foreground sm:mt-0.5">{note}</p>}
      </div>
      <p className="tnum shrink-0 font-serif text-xl leading-none text-primary sm:mt-2 sm:text-2xl">{time}</p>
    </div>
  );
}
