import type { PresentationTheme, SlideElement } from "@Prezzy/shared";
import { XIcon } from "lucide-react";
import { useState } from "react";
import { SlideCanvas } from "@/components/slide-canvas";

export function SlidePeek({ elements, theme }: { elements: SlideElement[]; theme?: PresentationTheme | null }) {
  const [open, setOpen] = useState(false);
  const canvas = <SlideCanvas elements={elements} scaleToFit theme={theme} className="h-full w-full" />;

  return (
    <>
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="aspect-video w-full overflow-hidden rounded-xl border border-hairline bg-surface transition-transform active:scale-[0.99]"
        >
          <div className="pointer-events-none size-full">{canvas}</div>
        </button>
        <p className="text-center text-sm text-fg-subtle">Follow along on the main screen.</p>
      </div>
      {open && (
        <button
          type="button"
          aria-label="Close"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3"
        >
          <XIcon className="absolute top-4 right-4 size-5 text-white/70" />
          <div className="pointer-events-none aspect-video w-full max-w-5xl overflow-hidden rounded-lg bg-white">
            {canvas}
          </div>
        </button>
      )}
    </>
  );
}
