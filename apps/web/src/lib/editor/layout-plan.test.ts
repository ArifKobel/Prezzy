import { describe, expect, it } from "vitest";
import { planLayoutChange, slotToInput } from "@/lib/editor/layout-plan";
import type { LayoutSlot } from "@/lib/slide-layouts";

const slot = (type: LayoutSlot["type"], y: number): LayoutSlot => ({
  type, role: type, x: 10, y, width: 80, height: 10, props: { content: type },
});

describe("planLayoutChange", () => {
  it("moves existing elements of the same type in reading order", () => {
    const elements = [
      { id: "lower", slideId: "s", type: "text" as const, x: 0, y: 50 },
      { id: "upper", slideId: "s", type: "text" as const, x: 0, y: 10 },
    ];
    const steps = planLayoutChange(elements, "s", [slot("text", 5), slot("text", 60)]);
    expect(steps).toEqual([
      { kind: "move", id: "upper", geo: { x: 10, y: 5, width: 80, height: 10 } },
      { kind: "move", id: "lower", geo: { x: 10, y: 60, width: 80, height: 10 } },
    ]);
  });

  it("adds slots that have no matching element", () => {
    const steps = planLayoutChange([], "s", [slot("heading", 5)]);
    expect(steps).toEqual([{ kind: "add", input: slotToInput(slot("heading", 5)) }]);
  });

  it("ignores other slides and interactive elements", () => {
    const elements = [
      { id: "other", slideId: "t", type: "text" as const, x: 0, y: 0 },
      { id: "quiz", slideId: "s", type: "quiz" as const, x: 0, y: 0 },
    ];
    const steps = planLayoutChange(elements, "s", [slot("text", 5)]);
    expect(steps.map((step) => step.kind)).toEqual(["add"]);
  });
});

describe("slotToInput", () => {
  it("drops the slot role", () => {
    expect(slotToInput(slot("text", 5))).toEqual({
      type: "text", x: 10, y: 5, width: 80, height: 10, props: { content: "text" },
    });
  });
});
