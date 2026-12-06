import { describe, expect, it } from "vitest";
import { adjacentSlideId, arrowNudge, isTextEntryTarget } from "@/lib/editor/keyboard";

describe("arrowNudge", () => {
  it("moves one step, or five with shift", () => {
    expect(arrowNudge("ArrowLeft", false)).toEqual({ dx: -1, dy: 0 });
    expect(arrowNudge("ArrowDown", true)).toEqual({ dx: 0, dy: 5 });
  });

  it("ignores other keys", () => {
    expect(arrowNudge("Enter", false)).toBeNull();
  });
});

describe("adjacentSlideId", () => {
  const slides = [{ id: "a" }, { id: "b" }, { id: "c" }];

  it("finds the next and previous slide", () => {
    expect(adjacentSlideId(slides, "b", 1)).toBe("c");
    expect(adjacentSlideId(slides, "b", -1)).toBe("a");
  });

  it("stops at the ends of the deck", () => {
    expect(adjacentSlideId(slides, "c", 1)).toBeNull();
    expect(adjacentSlideId(slides, "a", -1)).toBeNull();
    expect(adjacentSlideId([], null, 1)).toBeNull();
  });
});

describe("isTextEntryTarget", () => {
  const node = (tagName: string, inEditor = false) =>
    ({ tagName, closest: () => (inEditor ? {} : null) }) as unknown as EventTarget;

  it("detects inputs, text areas and rich text editors", () => {
    expect(isTextEntryTarget(node("INPUT"))).toBe(true);
    expect(isTextEntryTarget(node("TEXTAREA"))).toBe(true);
    expect(isTextEntryTarget(node("P", true))).toBe(true);
  });

  it("lets other targets through", () => {
    expect(isTextEntryTarget(node("DIV"))).toBe(false);
    expect(isTextEntryTarget(null)).toBe(false);
  });
});
