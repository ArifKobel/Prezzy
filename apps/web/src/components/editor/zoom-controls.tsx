import { Minus, Plus } from "lucide-react";

export function ZoomControls({ zoom, setZoom, onReset }: {
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  onReset: () => void;
}) {
  return (
    <div className="absolute bottom-3 left-3 z-50 flex items-center gap-0.5 rounded-lg border border-hairline bg-elevated/90 p-0.5 shadow-sm backdrop-blur-sm">
      <button onClick={() => setZoom((z) => Math.max(0.1, z * 0.9))} aria-label="Zoom out" className="flex size-6 items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-tint hover:text-fg">
        <Minus className="size-3" />
      </button>
      <button onClick={onReset} className="h-6 min-w-[40px] rounded-md px-1 text-center text-2xs tabular-nums text-fg-subtle transition-colors hover:bg-tint hover:text-fg" title="Reset zoom">
        {Math.round(zoom * 100)}%
      </button>
      <button onClick={() => setZoom((z) => Math.min(5, z * 1.1))} aria-label="Zoom in" className="flex size-6 items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-tint hover:text-fg">
        <Plus className="size-3" />
      </button>
    </div>
  );
}
