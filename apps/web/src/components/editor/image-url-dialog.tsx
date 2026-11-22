import { Button } from "@Prezzy/ui/components/button";
import { Input } from "@Prezzy/ui/components/input";
import { X } from "lucide-react";

export function ImageUrlDialog({ value, onChange, onSubmit, onClose }: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onClose: () => void;
}) {
  return (
    <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-[2px]" onClick={onClose}>
      <div className="w-[400px] rounded-xl border border-hairline bg-elevated p-5 shadow-lg" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-medium text-fg-strong">Image URL</h3>
          <Button variant="ghost" size="icon-xs" onClick={onClose} aria-label="Close">
            <X className="size-3.5" />
          </Button>
        </div>
        <div className="flex gap-2">
          <Input
            type="url" value={value} onChange={(e) => onChange(e.target.value)}
            placeholder="https://example.com/image.jpg"
            className="flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") onSubmit();
              if (e.key === "Escape") onClose();
            }}
            autoFocus
          />
          <Button variant="primary" onClick={onSubmit} disabled={!value.trim()}>
            Set
          </Button>
        </div>
        <p className="mt-2 text-xs text-fg-subtle">Paste a direct URL to an image (JPG, PNG, GIF, WebP, SVG)</p>
      </div>
    </div>
  );
}
