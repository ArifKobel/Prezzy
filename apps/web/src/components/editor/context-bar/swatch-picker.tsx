import { cn } from "@Prezzy/ui/lib/utils";
import { CheckIcon } from "lucide-react";
import { useState } from "react";
import { BarPopover } from "./bar-popover";
import { Dot } from "./bar-primitives";
import { CUSTOM_COLOR_GRADIENT, matchSwatch, type Swatch, toHex } from "./colors";
import { CustomColor } from "./custom-color";

interface SwatchPickerProps {
  swatches: Swatch[];
  current: string | null | undefined;
  customFallback: string;
  onPick: (value: string | null) => void;
  close: () => void;
}

export function SwatchPicker({ swatches, current, customFallback, onPick, close }: SwatchPickerProps) {
  const matched = matchSwatch(swatches, current);
  const isCustom = !!current && !matched;
  const [showCustom, setShowCustom] = useState(isCustom);
  const customValue = isCustom && current ? (toHex(current) ?? customFallback) : customFallback;

  return (
    <div className="flex w-[188px] flex-col gap-2">
      <div className="grid grid-cols-6 gap-1.5">
        {swatches.map((s) => (
          <button
            key={s.label}
            type="button"
            title={s.label}
            aria-label={s.label}
            aria-pressed={s === matched}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => { onPick(s.value); close(); }}
            className="flex size-6 items-center justify-center rounded-full transition-transform hover:scale-110"
          >
            <Dot color={s.color} ringed={s === matched} className="size-5" />
          </button>
        ))}
      </div>
      <button
        type="button"
        aria-expanded={showCustom}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setShowCustom((v) => !v)}
        className={cn(
          "flex h-7 items-center gap-2 rounded-md px-1.5 text-xs text-fg-subtle transition-colors hover:bg-tint hover:text-fg-strong",
          isCustom && "font-medium text-fg-strong",
        )}
      >
        <Dot color={isCustom ? customValue : CUSTOM_COLOR_GRADIENT} />
        Custom
        {isCustom && <CheckIcon className="ml-auto size-3.5" />}
      </button>
      {showCustom && <CustomColor value={customValue} onCommit={(hex) => onPick(hex)} />}
    </div>
  );
}

interface ColorPopoverProps {
  label: string;
  caption?: string;
  className?: string;
  swatches: Swatch[];
  current: string | null | undefined;
  shown: string;
  onPick: (value: string | null) => void;
}

export function ColorPopover({ label, caption, className, swatches, current, shown, onPick }: ColorPopoverProps) {
  const dot = <Dot color={shown} />;
  return (
    <BarPopover
      label={label}
      className={className}
      trigger={caption ? <><span className="font-normal text-fg-muted">{caption}</span>{dot}</> : dot}
    >
      {(close) => (
        <SwatchPicker
          swatches={swatches}
          current={current}
          customFallback={toHex(shown) ?? "#000000"}
          onPick={onPick}
          close={close}
        />
      )}
    </BarPopover>
  );
}
