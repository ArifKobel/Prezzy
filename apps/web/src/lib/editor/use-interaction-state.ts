import type { Rect, SnapLines } from "@/lib/editor/store";
import { useEditorState } from "@/lib/editor/use-editor";

const EMPTY_POSITIONS: ReadonlyMap<string, { x: number; y: number }> = new Map();
const EMPTY_SNAP_LINES: SnapLines = { vLines: [], hLines: [] };

export function useEditingId(): string | null {
  return useEditorState((state) => (state.interaction.kind === "text" ? state.interaction.id : null));
}

export function useDragPositions(): ReadonlyMap<string, { x: number; y: number }> {
  return useEditorState((state) => (state.interaction.kind === "drag" ? state.interaction.positions : EMPTY_POSITIONS));
}

export function useSnapLines(): SnapLines {
  return useEditorState((state) => (state.interaction.kind === "drag" ? state.interaction.snapLines : EMPTY_SNAP_LINES));
}

export function useMarqueeRect(): Rect | null {
  return useEditorState((state) => (state.interaction.kind === "marquee" ? state.interaction.rect : null));
}
