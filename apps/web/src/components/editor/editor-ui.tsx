import { cn } from "@Prezzy/ui/lib/utils";
import {
  ArrowRight,
  Circle,
  Diamond,
  Hexagon,
  Square,
  Star,
  Triangle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function ToolbarBtn({ icon, label, onClick, disabled, className }: {
  icon: React.ReactNode; label: string; onClick?: () => void; disabled?: boolean; className?: string;
}) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={cn("flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-fg-subtle transition-colors hover:bg-tint hover:text-fg disabled:pointer-events-none disabled:opacity-40", className)}
    >{icon}{label}</button>
  );
}

export function TabBtn({ label, active, onClick, className }: { label: string; active?: boolean; onClick?: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} className={cn("border-b-2 px-3 py-2 text-xs font-medium transition-colors", active ? "border-fg-strong text-fg-strong" : "border-transparent text-fg-subtle hover:text-fg", className)}>
      {label}
    </button>
  );
}

export function ElementTile({ icon, label, onClick, disabled }: {
  icon: React.ReactNode; label: string; onClick?: () => void; disabled?: boolean;
}) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-hairline bg-surface p-3 text-center transition-colors hover:border-line hover:bg-tint disabled:cursor-not-allowed disabled:opacity-40"
    >
      <span className="text-fg">{icon}</span>
      <span className="text-2xs font-medium text-fg-subtle">{label}</span>
    </button>
  );
}

export function InteractiveCard({ icon, title, subtitle, onClick, disabled }: { icon: React.ReactNode; title: string; subtitle: string; onClick?: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={cn("flex w-full items-center gap-3 rounded-lg border border-hairline bg-surface p-2.5 text-left transition-colors", disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer hover:border-line hover:bg-tint")}>
      <div className="flex shrink-0 items-center justify-center rounded-md bg-recessed p-2">
        <span className="text-fg">{icon}</span>
      </div>
      <div>
        <p className="text-sm font-medium text-fg-strong">{title}</p>
        <p className="text-xs text-fg-subtle">{subtitle}</p>
      </div>
    </button>
  );
}

export function ShapeIcon({ type, className }: { type: string; className?: string }) {
  switch (type) {
    case "circle":    return <Circle className={className} />;
    case "triangle":  return <Triangle className={className} />;
    case "diamond":   return <Diamond className={className} />;
    case "star":      return <Star className={className} />;
    case "hexagon":   return <Hexagon className={className} />;
    case "arrow-right": return <ArrowRight className={className} />;
    case "pill":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="1" y="6" width="22" height="12" rx="6" />
        </svg>
      );
    default: return <Square className={className} />;
  }
}

export function SectionLabel({ label }: { icon?: React.ReactNode; label: string }) {
  return (
    <div className="mb-1.5 flex items-center gap-1.5">
      <span className="text-xs font-medium text-fg-subtle">{label}</span>
    </div>
  );
}

export function PropSlider({ label, value, onChange, onPreview, min = 0, max = 100 }: {
  label: string; value: number; onChange: (v: number) => void; onPreview?: (v: number) => void; min?: number; max?: number; icon?: React.ReactNode;
}) {
  const [local, setLocal] = useState(value);
  const dragging = useRef(false);
  const localRef = useRef(local);

  useEffect(() => {
    if (!dragging.current) setLocal(value);
  }, [value]);

  function handleChange(v: number) {
    setLocal(v);
    localRef.current = v;
    onPreview?.(v);
  }

  function commit() {
    dragging.current = false;
    onChange(localRef.current);
  }

  return (
    <section className="flex items-center gap-2">
      <span className="w-[72px] shrink-0 truncate text-xs text-fg-subtle" title={label}>{label}</span>
      <input
        type="range" min={min} max={max} value={local}
        onChange={(e) => handleChange(Number(e.target.value))}
        onPointerDown={() => { dragging.current = true; }}
        onPointerUp={commit}
        onLostPointerCapture={commit}
        className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-tint-strong accent-fg-strong"
      />
      <span className="w-7 text-right text-xs tabular-nums text-fg-subtle">{local}</span>
    </section>
  );
}

export function PropNumberInput({ label, value, onChange, min, max }: {
  label: string; value: number; onChange: (v: number) => void; min?: number; max?: number;
}) {
  const [draft, setDraft] = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(String(value));
  }, [value, focused]);

  function clamp(n: number) {
    return Math.max(min ?? -Infinity, Math.min(max ?? Infinity, n));
  }

  function commit(v: string) {
    const n = parseFloat(v);
    if (!Number.isNaN(n)) onChange(Math.round(clamp(n) * 100) / 100);
  }

  function stepBy(delta: number) {
    const n = clamp((parseFloat(draft) || 0) + delta);
    setDraft(String(n));
    onChange(n);
  }

  return (
    <label className="flex h-7 cursor-text items-center rounded-md border border-transparent bg-recessed pl-2 transition-colors focus-within:border-fg-subtle focus-within:bg-surface hover:border-line">
      <span className="w-4 shrink-0 select-none text-2xs text-fg-muted">{label}</span>
      <input
        type="text" inputMode="numeric" value={draft}
        onChange={(e) => setDraft(e.target.value.replace(/[^0-9.-]/g, ""))}
        onFocus={(e) => { setFocused(true); e.target.select(); }}
        onBlur={(e) => { setFocused(false); commit(e.target.value); }}
        onKeyDown={(e) => {
          if (e.key === "Enter") { commit((e.target as HTMLInputElement).value); (e.target as HTMLInputElement).blur(); }
          if (e.key === "Escape") { setDraft(String(value)); (e.target as HTMLInputElement).blur(); }
          if (e.key === "ArrowUp") { e.preventDefault(); stepBy(e.shiftKey ? 10 : 1); }
          if (e.key === "ArrowDown") { e.preventDefault(); stepBy(e.shiftKey ? -10 : -1); }
          e.stopPropagation();
        }}
        className="w-full min-w-0 bg-transparent pr-2 text-xs tabular-nums text-fg outline-none"
      />
    </label>
  );
}
