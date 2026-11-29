import { describe, expect, it } from "vitest";
import { formatCountdown } from "@/lib/countdown";

describe("formatCountdown", () => {
  it.each([
    [60, "1:00"],
    [30, "0:30"],
    [600, "10:00"],
    [59.2, "1:00"],
    [0.4, "0:01"],
    [0, "0:00"],
    [-3, "0:00"],
  ])("formats %s seconds as %s", (seconds, label) => {
    expect(formatCountdown(seconds)).toBe(label);
  });
});
