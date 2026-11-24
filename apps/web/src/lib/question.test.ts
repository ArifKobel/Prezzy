import { describe, expect, it } from "vitest";
import { buildRail } from "@/lib/question";

describe("buildRail", () => {
  it("gives every piece of a split group its own id", () => {
    const slides = [{ id: "a" }, { id: "x" }, { id: "b" }];
    const elements = new Map([
      ["a", [{ id: "src", type: "quiz" as const, props: null }]],
      ["b", [{ id: "m", type: "quiz" as const, props: { sourceId: "src", stage: "results" as const } }]],
    ]);
    const items = buildRail(slides, elements);
    const groups = items.filter((item) => item.kind === "group");
    expect(groups).toHaveLength(2);
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
    expect(groups.every((item) => item.kind === "group" && item.key === "src")).toBe(true);
  });
});
