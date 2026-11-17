import { useMemo, useRef, useState } from "react";
import { Delete } from "lucide-react";
import {
  BOARD_ACCESS_PIN_LENGTH,
  dialPadDigits,
  grantAccess,
  isValidAccessCode,
} from "@/lib/board-access";

const SLOT_TONES = [
  { empty: "border-champagne bg-champagne/25", filled: "border-transparent bg-champagne shadow-soft" },
  { empty: "border-primary/30 bg-primary/10", filled: "border-transparent bg-primary shadow-soft" },
  { empty: "border-accent/40 bg-accent/15", filled: "border-transparent bg-accent shadow-soft" },
  { empty: "border-primary/50 bg-primary/20", filled: "border-transparent bg-[oklch(0.28_0.05_175)] shadow-soft" },
] as const;

export function BoardAdminLogin({ onUnlocked }: { onUnlocked: () => void }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [remember, setRemember] = useState(true);
  const ignoreClickRef = useRef(false);
  const dialKeys = useMemo(() => dialPadDigits(), []);

  function pressDigit(digit: string) {
    setError(false);
    setPin((prev) => {
      if (prev.length >= BOARD_ACCESS_PIN_LENGTH) return prev;
      const next = `${prev}${digit}`;
      if (next.length === BOARD_ACCESS_PIN_LENGTH) {
        queueMicrotask(() => {
          if (isValidAccessCode(next)) {
            grantAccess(remember);
            onUnlocked();
          } else {
            setError(true);
            setPin("");
          }
        });
      }
      return next;
    });
  }

  function onDelete() {
    setError(false);
    setPin((prev) => prev.slice(0, -1));
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-5 py-12">
      <div className="glass w-full rounded-[1.75rem] p-6 shadow-soft sm:p-8">
        <p className="eyebrow text-center">Board admin</p>
        <h1 className="mt-3 text-center font-serif text-3xl text-primary">Enter access key</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Daily 4-digit code (DDMM), or the fixed desk override.
        </p>

        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Access key</p>
            <p className="text-[11px] font-semibold tabular-nums text-muted-foreground">
              {pin.length}/{BOARD_ACCESS_PIN_LENGTH}
            </p>
          </div>

          <div className="flex items-center justify-center gap-2.5" aria-label="PIN progress" aria-live="polite">
            {SLOT_TONES.map((tone, i) => {
              const filled = i < pin.length;
              return (
                <span
                  key={i}
                  className={`h-3 w-10 rounded-full border transition-all duration-300 ${
                    error && filled
                      ? "border-transparent bg-destructive"
                      : filled
                        ? tone.filled
                        : tone.empty
                  } ${filled && !error ? "scale-105" : ""}`}
                />
              );
            })}
          </div>

          <div
            className={`rounded-2xl border p-2.5 ${
              error ? "border-destructive/50 bg-destructive/5" : "border-border bg-[oklch(0.97_0.007_85)/0.7]"
            }`}
            role="group"
            aria-label="Access dial"
          >
            <div className="flex items-stretch justify-between gap-2">
              {dialKeys.map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onPointerDown={(e) => {
                    if (e.pointerType === "mouse") return;
                    e.preventDefault();
                    ignoreClickRef.current = true;
                    pressDigit(digit);
                  }}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    if (ignoreClickRef.current) {
                      ignoreClickRef.current = false;
                      return;
                    }
                    pressDigit(digit);
                  }}
                  className="h-12 min-w-0 flex-1 rounded-xl border border-border bg-background text-[18px] font-bold text-primary transition active:translate-y-[2px]"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={onDelete}
                disabled={pin.length === 0}
                aria-label="Delete last digit"
                className="flex h-12 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/60 text-muted-foreground disabled:opacity-30"
              >
                <Delete size={16} strokeWidth={2.15} />
              </button>
            </div>
          </div>

          {error && <p className="text-center text-xs font-medium text-destructive">Incorrect code — try again.</p>}

          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Keep unlocked until midnight
          </label>
        </div>
      </div>
    </div>
  );
}
