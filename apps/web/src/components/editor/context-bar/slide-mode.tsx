import type { ResolvedSlideTheme } from "@Prezzy/shared";
import { PaletteIcon, RotateCcwIcon } from "lucide-react";
import { BarPopover } from "./bar-popover";
import { Divider, Dot, Label, chipClass, iconBtnClass } from "./bar-primitives";
import { CUSTOM_COLOR_GRADIENT, matchSwatch, toHex } from "./colors";
import { CustomColor } from "./custom-color";
import { slideBgSwatches } from "./swatches";
import type { ContextBarProps } from "./types";

export function SlideMode({ props, base }: { props: ContextBarProps; base: ResolvedSlideTheme }) {
  const { slide, slideNumber, designOpen, onOpenDesign, onSetSlideBg } = props;
  if (!slide) return null;
  const swatches = slideBgSwatches(base);
  const matched = matchSwatch(swatches, slide.bg);
  const isCustom = !!slide.bg && !matched;

  return (
    <>
      <Label className="pl-1.5">Slide {slideNumber}</Label>
      <Divider />
      <Label>Background</Label>
      {swatches.map((s) => (
        <button
          key={s.label}
          type="button"
          title={s.label}
          aria-label={`Background ${s.label}`}
          aria-pressed={s === matched}
          onClick={() => onSetSlideBg(slide.id, s.value)}
          className="flex h-[30px] shrink-0 items-center rounded-[7px] px-[5px] transition-colors hover:bg-tint"
        >
          <Dot color={s.color} ringed={s === matched} />
        </button>
      ))}
      <BarPopover
        label="Custom background"
        active={isCustom}
        className="px-[5px]"
        trigger={<Dot color={isCustom && slide.bg ? slide.bg : CUSTOM_COLOR_GRADIENT} ringed={isCustom} />}
      >
        {() => (
          <div className="flex w-[188px] flex-col gap-2">
            <span className="text-xs font-medium text-fg-subtle">Custom background</span>
            <CustomColor value={(slide.bg && toHex(slide.bg)) || base.bg} onCommit={(hex) => onSetSlideBg(slide.id, hex)} />
          </div>
        )}
      </BarPopover>
      {slide.bg && (
        <button
          type="button"
          title="Reset to theme"
          aria-label="Reset background"
          onClick={() => onSetSlideBg(slide.id, null)}
          className={iconBtnClass}
        >
          <RotateCcwIcon className="size-3.5" />
        </button>
      )}
      <Divider />
      <button
        type="button"
        aria-pressed={designOpen}
        onClick={onOpenDesign}
        className={chipClass(designOpen)}
      >
        <PaletteIcon className="size-[15px]" />
        Design
      </button>
    </>
  );
}
