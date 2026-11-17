import type { BoardHubSettings, JamaatSlot, SolarSlot } from "@/lib/boardhub";
import { defaultSettings } from "@/lib/boardhub";
import { X } from "lucide-react";

type Props = {
  open: boolean;
  settings: BoardHubSettings;
  onClose: () => void;
  onChange: (next: BoardHubSettings) => void;
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-champagne";

export function BoardHubSettingsDrawer({ open, settings, onClose, onChange }: Props) {
  if (!open) return null;

  const patch = (partial: Partial<BoardHubSettings>) => onChange({ ...settings, ...partial });
  const setJamaat = (id: string, time: string) =>
    patch({ jamaat: settings.jamaat.map((slot) => (slot.id === id ? { ...slot, time } : slot)) });
  const setSolar = (id: string, time: string) =>
    patch({ solar: settings.solar.map((slot) => (slot.id === id ? { ...slot, time } : slot)) });

  const onFile = (key: "logoSrc" | "backgroundSrc", file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") patch({ [key]: reader.result });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-border bg-[oklch(0.97_0.007_85)] shadow-soft"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne">Preview</p>
            <h2 className="font-serif text-2xl text-primary">Settings</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-border p-2 text-primary" aria-label="Close settings">
            <X size={16} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4">
          <Field label="Masjid name">
            <input className={inputClass} value={settings.masjid} onChange={(e) => patch({ masjid: e.target.value })} />
          </Field>
          <Field label="Location">
            <input className={inputClass} value={settings.location} onChange={(e) => patch({ location: e.target.value })} />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Logo">
              <input type="file" accept="image/*" onChange={(e) => onFile("logoSrc", e.target.files?.[0] ?? null)} />
            </Field>
            <Field label="Background">
              <input type="file" accept="image/*" onChange={(e) => onFile("backgroundSrc", e.target.files?.[0] ?? null)} />
            </Field>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Jamaat times</p>
            <div className="grid grid-cols-2 gap-2">
              {settings.jamaat.map((slot: JamaatSlot) => (
                <Field key={slot.id} label={slot.name}>
                  <input className={inputClass} type="time" value={slot.time.slice(0, 5)} onChange={(e) => setJamaat(slot.id, e.target.value)} />
                </Field>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Daily times</p>
            <div className="grid grid-cols-2 gap-2">
              {settings.solar.map((slot: SolarSlot) => (
                <Field key={slot.id} label={slot.label}>
                  <input className={inputClass} type="time" value={slot.time.slice(0, 5)} onChange={(e) => setSolar(slot.id, e.target.value)} />
                </Field>
              ))}
            </div>
          </div>

          <Field label="Notices / messages (one per line — Glass Awqat)">
            <textarea
              className={`${inputClass} min-h-28 resize-y`}
              value={settings.messages.join("\n")}
              onChange={(e) =>
                patch({
                  messages: e.target.value
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean),
                })
              }
              placeholder="Asr Now 17:45 · Esha now 20:10"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Hijri offset (days)">
              <input
                className={inputClass}
                type="number"
                value={settings.hijriOffset}
                onChange={(e) => patch({ hijriOffset: Number(e.target.value) || 0 })}
              />
            </Field>
            <Field label="Jamaat Now (minutes)">
              <input
                className={inputClass}
                type="number"
                min={0}
                max={30}
                value={settings.jamaatNowMinutes}
                onChange={(e) => patch({ jamaatNowMinutes: Number(e.target.value) || 0 })}
              />
            </Field>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={settings.clock12h} onChange={(e) => patch({ clock12h: e.target.checked })} />
            12-hour clock
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={settings.highlightNextSolar} onChange={(e) => patch({ highlightNextSolar: e.target.checked })} />
            Highlight next solar event
          </label>

          <div className="rounded-2xl border border-border bg-background p-3">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={settings.demoEnabled} onChange={(e) => patch({ demoEnabled: e.target.checked })} />
              Demo clock
            </label>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Field label="Demo date">
                <input className={inputClass} type="date" value={settings.demoDate} onChange={(e) => patch({ demoDate: e.target.value })} />
              </Field>
              <Field label="Demo time">
                <input className={inputClass} type="time" step={1} value={settings.demoTime.slice(0, 8)} onChange={(e) => patch({ demoTime: e.target.value.length === 5 ? `${e.target.value}:00` : e.target.value })} />
              </Field>
            </div>
          </div>
        </div>

        <div className="border-t border-border p-4">
          <button
            type="button"
            className="w-full rounded-full border border-primary/25 px-4 py-2.5 text-sm font-semibold text-primary"
            onClick={() => onChange(defaultSettings())}
          >
            Reset sample data
          </button>
        </div>
      </aside>
    </div>
  );
}
