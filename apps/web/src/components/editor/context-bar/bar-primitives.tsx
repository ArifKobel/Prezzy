import { cn } from "@Prezzy/ui/lib/utils";
import type { ReactNode } from "react";

export function chipClass(active?: boolean) {
  return cn(
    "flex h-[30px] shrink-0 items-center gap-1.5 rounded-[7px] px-[9px] text-xs font-medium text-fg-strong transition-colors hover:bg-tint disabled:pointer-events-none disabled:opacity-40",
    active && "bg-recessed",
  );
}

export const iconBtnClass =
  "flex size-[30px] shrink-0 items-center justify-center rounded-[7px] text-fg-subtle transition-colors hover:bg-tint hover:text-fg-strong data-popup-open:bg-tint data-popup-open:text-fg-strong";

export function Divider() {
  return <span className="mx-1 h-[18px] w-px shrink-0 bg-hairline" />;
}

export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("shrink-0 px-1 text-xs text-fg-muted", className)}>{children}</span>;
}

export function ModeTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <Label className={cn("pl-1.5 font-medium text-fg-strong", className)}>{children}</Label>;
}

export function Dot({ color, ringed, className }: { color: string; ringed?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "block size-4 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]",
        ringed && "ring-2 ring-fg-strong ring-offset-2 ring-offset-surface",
        className,
      )}
      style={{ background: color }}
    />
  );
}
