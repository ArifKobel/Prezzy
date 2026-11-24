import { Minus, Plus } from "lucide-react";

export function ZoomControls({ zoom, setZoom, onReset }: {
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  onReset: () => void;
}) {
  return (
    <div className="absolute bottom-3 right-3 z-40 flex h-[38px] items-center gap-0.5 rounded-[10px] border border-hairline bg-surface px-1 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <button onClick={() => setZoom((z) => Math.max(0.1, z * 0.9))} aria-label="Zoom out" className="flex size-7 items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-tint hover:text-fg">
        <Minus className="size-3" />
      </button>
      <button onClick={onReset} className="h-7 min-w-[44px] rounded-md px-1 text-center text-xs font-medium tabular-nums text-fg-subtle transition-colors hover:bg-tint hover:text-fg" title="Reset zoom">
        {Math.round(zoom * 100)}%
      </button>
      <button onClick={() => setZoom((z) => Math.min(5, z * 1.1))} aria-label="Zoom in" className="flex size-7 items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-tint hover:text-fg">
        <Plus className="size-3" />
      </button>
    </div>
  );
}
