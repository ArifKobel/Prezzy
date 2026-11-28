import { cn } from "@Prezzy/ui/lib/utils";

export function FmtBtn({ active, onClick, children, title }: {
  active?: boolean; onClick: () => void; children: React.ReactNode; title?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      onClick={(e) => { if (e.detail === 0) onClick(); }}
      className={cn(
        "flex size-[30px] shrink-0 items-center justify-center rounded-[7px] text-xs transition-colors",
        active
          ? "bg-tint-strong text-fg-strong"
          : "text-fg-subtle hover:bg-tint hover:text-fg-strong",
      )}
    >{children}</button>
  );
}
