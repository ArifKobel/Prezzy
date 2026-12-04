import type { ResolvedSlideTheme } from "@Prezzy/shared";
import { parseColorToRgb } from "@/components/editor/toolbar/color-utils";
import { themeColorValue } from "@/lib/theme-tokens";

export interface Swatch {
  value: string | null;
  color: string;
  label: string;
}

export const HEX = /^#[0-9a-f]{6}$/i;

export const CUSTOM_COLOR_GRADIENT = "conic-gradient(#f87171, #facc15, #4ade80, #60a5fa, #c084fc, #f87171)";

export function toHex(value: string): string | null {
  if (HEX.test(value)) return value.toLowerCase();
  const rgb = parseColorToRgb(value);
  if (!rgb || rgb.some((n) => Number.isNaN(n))) return null;
  return `#${rgb.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}

export function sameColor(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return !a && !b;
  const ka = a.trim().toLowerCase();
  const kb = b.trim().toLowerCase();
  if (ka === kb) return true;
  const ha = toHex(ka);
  return ha !== null && ha === toHex(kb);
}

export function matchSwatch(swatches: Swatch[], current: string | null | undefined): Swatch | undefined {
  return swatches.find((s) => (s.value === null ? !current : sameColor(s.value, current)));
}

export function slideVarColor(value: string | null | undefined, theme: ResolvedSlideTheme): string | undefined {
  if (!value) return undefined;
  const token = /^var\(--slide-([a-z]+)\)$/.exec(value.trim())?.[1];
  return themeColorValue(token ?? value, theme) ?? value;
}
