import type { ResolvedSlideTheme } from "@Prezzy/shared";
import { mixHex } from "@Prezzy/shared/theme";
import type { Swatch } from "./colors";

export function slideBgSwatches(t: ResolvedSlideTheme): Swatch[] {
  return [
    { value: null, color: t.bg, label: "Theme background" },
    { value: t.surface, color: t.surface, label: "Surface" },
    { value: mixHex(t.bg, t.accent, 0.12), color: mixHex(t.bg, t.accent, 0.12), label: "Soft accent" },
    { value: mixHex(t.bg, t.accent, 0.3), color: mixHex(t.bg, t.accent, 0.3), label: "Accent tint" },
    { value: t.accent, color: t.accent, label: "Accent" },
    { value: t.text, color: t.text, label: "Contrast" },
  ];
}

export function textSwatches(t: ResolvedSlideTheme, heading: boolean): Swatch[] {
  return [
    { value: null, color: heading ? t.heading : t.text, label: "Theme default" },
    { value: "var(--slide-text)", color: t.text, label: "Text" },
    { value: "var(--slide-accent)", color: t.accent, label: "Accent" },
    { value: "var(--slide-muted)", color: t.muted, label: "Muted" },
    { value: "var(--slide-surface)", color: t.surface, label: "Surface" },
    { value: "var(--slide-bg)", color: t.bg, label: "Background" },
  ];
}

export function shapeSwatches(t: ResolvedSlideTheme): Swatch[] {
  return [
    { value: null, color: t.surface, label: "Surface" },
    { value: "accent", color: t.accent, label: "Accent" },
    { value: "text", color: t.text, label: "Text" },
    { value: "muted", color: t.muted, label: "Muted" },
    { value: "heading", color: t.heading, label: "Heading" },
    { value: "bg", color: t.bg, label: "Background" },
  ];
}

export function accentSwatches(t: ResolvedSlideTheme): Swatch[] {
  const light = mixHex(t.accent, t.bg, 0.45);
  const deep = mixHex(t.accent, t.text, 0.45);
  return [
    { value: null, color: t.accent, label: "Theme accent" },
    { value: light, color: light, label: "Light accent" },
    { value: deep, color: deep, label: "Deep accent" },
    { value: t.text, color: t.text, label: "Text" },
    { value: t.muted, color: t.muted, label: "Muted" },
  ];
}

export const QR_DEFAULT_COLOR = "#1b1e22";

export function qrSwatches(t: ResolvedSlideTheme): Swatch[] {
  return [
    { value: null, color: QR_DEFAULT_COLOR, label: "Default" },
    { value: t.text, color: t.text, label: "Text" },
    { value: t.accent, color: t.accent, label: "Accent" },
    { value: t.muted, color: t.muted, label: "Muted" },
  ];
}
