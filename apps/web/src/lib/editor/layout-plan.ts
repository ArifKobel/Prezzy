import type { SlideElementInput } from "@Prezzy/editor-doc";
import type { SlideElement } from "@Prezzy/shared";
import { isInteractiveType } from "@/lib/editor/element-rules";
import type { LayoutSlot } from "@/lib/slide-layouts";

export interface Geometry {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type LayoutStep =
  | { kind: "move"; id: string; geo: Geometry }
  | { kind: "add"; input: SlideElementInput };

type PlacedElement = Pick<SlideElement, "id" | "slideId" | "type" | "x" | "y">;

export function slotToInput(slot: LayoutSlot): SlideElementInput {
  return { type: slot.type, x: slot.x, y: slot.y, width: slot.width, height: slot.height, props: slot.props };
}

export function planLayoutChange(
  elements: readonly PlacedElement[],
  slideId: string,
  slots: readonly LayoutSlot[],
): LayoutStep[] {
  const candidates = elements
    .filter((el) => el.slideId === slideId && !isInteractiveType(el.type))
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const used = new Set<string>();
  return slots.map((slot) => {
    const match = candidates.find((el) => !used.has(el.id) && el.type === slot.type);
    if (!match) return { kind: "add", input: slotToInput(slot) };
    used.add(match.id);
    return { kind: "move", id: match.id, geo: { x: slot.x, y: slot.y, width: slot.width, height: slot.height } };
  });
}
