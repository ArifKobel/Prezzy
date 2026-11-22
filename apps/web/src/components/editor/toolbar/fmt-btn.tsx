import { cn } from "@Prezzy/ui/lib/utils";

export function FmtBtn({ active, onClick, children, title }: {
  active?: boolean; onClick: () => void; children: React.ReactNode; title?: string;
}) {
  return (
    <button
      title={title}
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      className={cn(
        "flex size-7 items-center justify-center rounded-md text-xs transition-colors",
        active
          ? "bg-tint-strong text-fg-strong"
          : "text-fg-subtle hover:bg-tint hover:text-fg",
      )}
    >{children}</button>
  );
}
