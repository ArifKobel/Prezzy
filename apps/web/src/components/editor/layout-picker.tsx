import { Button } from "@Prezzy/ui/components/button";
import { cn } from "@Prezzy/ui/lib/utils";
import { X } from "lucide-react";

import { SLIDE_LAYOUTS } from "@/lib/slide-layouts";

export function LayoutPicker({ onPick, onClose }: {
  onPick: (layoutId: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-[2px]" onClick={onClose}>
      <div className="flex max-h-[80vh] w-[640px] flex-col rounded-xl border border-hairline bg-elevated shadow-lg" onClick={(e) => e.stopPropagation()}>
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-hairline pr-3 pl-5">
          <h3 className="text-base font-medium text-fg-strong">Choose a layout</h3>
          <Button variant="ghost" size="icon-xs" onClick={onClose} aria-label="Close">
            <X className="size-3.5" />
          </Button>
        </div>
        <div className="grid grid-cols-4 gap-2.5 overflow-y-auto p-4">
          {SLIDE_LAYOUTS.filter((l) => l.id !== "blank").map((layout) => (
            <button
              key={layout.id}
              onClick={() => onPick(layout.id)}
              className="group flex flex-col items-center gap-1.5 rounded-lg border border-hairline bg-surface p-2 transition-colors hover:border-line hover:bg-tint"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm border border-hairline bg-recessed">
                {layout.slots.map((slot, i) => (
                  <div
                    key={i}
                    className={cn(
                      "absolute rounded-[2px]",
                      slot.type === "heading" ? "bg-fg/25" :
                      slot.type === "text" ? "bg-fg/10" :
                      slot.type === "image" ? "bg-fg-muted/25" :
                      slot.type === "shape" ? "bg-fg-muted/35" :
                      "bg-fg-muted/30",
                    )}
                    style={{
                      left: `${slot.x}%`, top: `${slot.y}%`,
                      width: `${slot.width}%`, height: `${slot.height}%`,
                    }}
                  />
                ))}
              </div>
              <div className="text-center">
                <p className="text-xs text-fg-subtle group-hover:text-fg">{layout.label}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
