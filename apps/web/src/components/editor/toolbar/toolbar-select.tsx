import { cn } from "@Prezzy/ui/lib/utils";
import { ChevronDownIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function ToolbarSelect({
  value, placeholder, options, onChange, className, renderOption, renderLabel, onHover, onHoverEnd,
}: {
  value: string;
  placeholder: string;
  options: { label: string; value: string }[];
  onChange: (v: string) => void;
  className?: string;
  renderOption?: (opt: { label: string; value: string }, selected: boolean) => React.ReactNode;
  renderLabel?: (label: string, value: string) => React.ReactNode;
  onHover?: (v: string) => void;
  onHoverEnd?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) { setOpen(false); onHoverEnd?.(); }
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open, onHoverEnd]);

  const matched = options.find((o) => o.value === value);
  const label = matched?.label ?? placeholder;

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onMouseDown={(e) => { e.preventDefault(); if (open) onHoverEnd?.(); setOpen((o) => !o); }}
        className={cn(
          "flex h-[30px] w-full items-center justify-between gap-1.5 rounded-[7px] px-2 text-xs font-medium text-fg-strong transition-colors hover:bg-tint",
          open && "bg-tint",
        )}
      >
        <span className="truncate">
          {renderLabel ? renderLabel(label, value) : label}
        </span>
        <ChevronDownIcon className="size-3 shrink-0 text-fg-muted" />
      </button>
      {open && (
        <div
          className="absolute left-0 top-full z-50 mt-1.5 max-h-72 min-w-full overflow-y-auto overflow-x-hidden rounded-lg border border-hairline bg-surface p-1 shadow-md"
          onMouseLeave={() => onHoverEnd?.()}
        >
          {options.map((opt) => (
            <button
              type="button"
              key={opt.value}
              onMouseDown={(e) => { e.preventDefault(); onHoverEnd?.(); onChange(opt.value); setOpen(false); }}
              onMouseEnter={() => onHover?.(opt.value)}
              className={cn(
                "block w-full rounded-sm px-2.5 text-left hover:bg-tint whitespace-nowrap",
                opt.value === value ? "bg-tint text-fg-strong" : "text-fg",
                !renderOption && "py-1.5 text-xs",
              )}
            >
              {renderOption ? renderOption(opt, opt.value === value) : opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
