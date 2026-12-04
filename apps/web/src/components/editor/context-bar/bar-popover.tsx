import { cn } from "@Prezzy/ui/lib/utils";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { chipClass } from "./bar-primitives";

interface BarPopoverProps {
  label: string;
  trigger: ReactNode;
  active?: boolean;
  className?: string;
  children: (close: () => void) => ReactNode;
}

export function BarPopover({ label, trigger, active, className, children }: BarPopoverProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        title={label}
        aria-label={label}
        aria-expanded={open}
        onMouseDown={(e) => { e.preventDefault(); setOpen((o) => !o); }}
        onClick={(e) => { if (e.detail === 0) setOpen((o) => !o); }}
        className={cn(chipClass(active), open && "bg-tint", className)}
      >
        {trigger}
      </button>
      {open && (
        <div className="absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2 whitespace-normal rounded-lg border border-hairline bg-surface p-2 shadow-md">
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
