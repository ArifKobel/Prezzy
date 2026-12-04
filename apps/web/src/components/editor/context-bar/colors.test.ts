import type { ResolvedSlideTheme } from "@Prezzy/shared";
import { describe, expect, it } from "vitest";
import { matchSwatch, sameColor, slideVarColor, type Swatch, toHex } from "./colors";

const theme = {
  bg: "#ffffff",
  surface: "#f4f4f5",
  text: "#111111",
  muted: "#777777",
  heading: "#000000",
  accent: "#3366ff",
} as ResolvedSlideTheme;

describe("toHex", () => {
  it("normalizes hex and rgb colors", () => {
    expect(toHex("#AABBCC")).toBe("#aabbcc");
    expect(toHex("rgb(255, 0, 16)")).toBe("#ff0010");
    expect(toHex("#abc")).toBe("#aabbcc");
  });

  it("rejects values it cannot parse", () => {
    expect(toHex("red")).toBeNull();
  });
});

describe("sameColor", () => {
  it("treats two empty values as equal", () => {
    expect(sameColor(null, undefined)).toBe(true);
    expect(sameColor(null, "#000000")).toBe(false);
  });

  it("compares across notations", () => {
    expect(sameColor("#FF0000", "rgb(255, 0, 0)")).toBe(true);
    expect(sameColor("#ff0000", "#00ff00")).toBe(false);
  });
});

describe("matchSwatch", () => {
  const swatches: Swatch[] = [
    { value: null, color: "#ffffff", label: "Default" },
    { value: "#ff0000", color: "#ff0000", label: "Red" },
  ];

  it("matches the default swatch when no color is set", () => {
    expect(matchSwatch(swatches, null)?.label).toBe("Default");
  });

  it("matches a swatch by color", () => {
    expect(matchSwatch(swatches, "rgb(255, 0, 0)")?.label).toBe("Red");
    expect(matchSwatch(swatches, "#00ff00")).toBeUndefined();
  });
});

describe("slideVarColor", () => {
  it("resolves slide variables and theme tokens", () => {
    expect(slideVarColor("var(--slide-accent)", theme)).toBe("#3366ff");
    expect(slideVarColor("muted", theme)).toBe("#777777");
  });

  it("passes other colors through", () => {
    expect(slideVarColor("#123456", theme)).toBe("#123456");
    expect(slideVarColor(null, theme)).toBeUndefined();
  });
});
