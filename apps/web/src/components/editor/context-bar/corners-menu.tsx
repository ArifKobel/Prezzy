import type { SlideElement } from "@Prezzy/shared";
import { type Choice, ChoiceMenu } from "./choice-menu";
import type { ContextBarProps } from "./types";

const CORNER_CHOICES: Choice[] = [
  { value: "theme", label: "Theme" },
  { value: "0", label: "Square" },
  { value: "8", label: "Small" },
  { value: "16", label: "Medium" },
  { value: "32", label: "Large" },
];

export function CornersMenu({ el, onUpdateProps }: { el: SlideElement; onUpdateProps: ContextBarProps["onUpdateProps"] }) {
  const radius = el.props?.borderRadius;
  const value = radius == null ? "theme" : String(radius);
  const known = CORNER_CHOICES.find((c) => c.value === value);
  const options = known ? CORNER_CHOICES : [...CORNER_CHOICES, { value, label: `${radius} px` }];
  return (
    <ChoiceMenu
      label="Corners"
      value={value}
      valueLabel={known?.label ?? `${radius} px`}
      options={options}
      onChange={(next) => onUpdateProps(el.id, { borderRadius: next === "theme" ? null : Number(next) })}
    />
  );
}
