import { cn } from "@Prezzy/ui/lib/utils";
import { ImageIcon, PaletteIcon, ShapesIcon, TypeIcon } from "lucide-react";
import type { ReactNode } from "react";

export type LeftPanel = "text" | "elements" | "media" | "design" | null;

type RailItem = { id: Exclude<LeftPanel, null>; label: string; icon: ReactNode };

const INSERT_ITEMS: RailItem[] = [
  { id: "text", label: "Text", icon: <TypeIcon /> },
  { id: "elements", label: "Elements", icon: <ShapesIcon /> },
  { id: "media", label: "Media", icon: <ImageIcon /> },
];

const DESIGN_ITEM: RailItem = { id: "design", label: "Design", icon: <PaletteIcon /> };

export function LeftRail({
  active,
  onChange,
  className,
}: {
  active: LeftPanel;
  onChange: (p: LeftPanel) => void;
  className?: string;
}) {
  function renderItem(item: RailItem) {
    const on = active === item.id;
    return (
      <button
        key={item.id}
        type="button"
        aria-pressed={on}
        onClick={() => onChange(on ? null : item.id)}
        className={cn(
          "flex w-[52px] flex-col items-center gap-1 rounded-lg pt-[7px] pb-1.5 text-[10.5px] leading-none font-medium transition-colors [&_svg]:size-[19px] [&_svg]:stroke-[1.7]",
          on ? "bg-recessed text-fg-strong" : "text-fg-subtle hover:bg-tint hover:text-fg-strong",
        )}
      >
        {item.icon}
        {item.label}
      </button>
    );
  }

  return (
    <nav
      aria-label="Insert and design"
      className={cn(
        "flex flex-col gap-0.5 rounded-[10px] border border-hairline bg-surface p-[5px] shadow-[0_1px_3px_rgba(0,0,0,0.04)]",
        className,
      )}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {INSERT_ITEMS.map(renderItem)}
      <span className="mx-1.5 my-[3px] h-px bg-hairline" />
      {renderItem(DESIGN_ITEM)}
    </nav>
  );
}
