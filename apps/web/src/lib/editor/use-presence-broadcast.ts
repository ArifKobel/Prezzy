import { useCallback, useEffect, useRef } from "react";
import type { Awareness } from "y-protocols/awareness";

const CURSOR_INTERVAL_MS = 40;

export function usePresenceBroadcast({
  awareness,
  name,
  slideId,
  selectedIds,
  canvasRef,
}: {
  awareness: Awareness;
  name: string | undefined;
  slideId: string | null;
  selectedIds: ReadonlySet<string>;
  canvasRef: React.RefObject<HTMLDivElement | null>;
}) {
  const cursorSentAt = useRef(0);

  useEffect(() => {
    awareness.setLocalStateField("user", { name: name ?? "Someone" });
  }, [awareness, name]);

  useEffect(() => {
    awareness.setLocalStateField("slideId", slideId);
  }, [awareness, slideId]);

  useEffect(() => {
    awareness.setLocalStateField("selection", [...selectedIds]);
  }, [awareness, selectedIds]);

  const broadcastCursor = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const now = performance.now();
    if (now - cursorSentAt.current < CURSOR_INTERVAL_MS) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    cursorSentAt.current = now;
    awareness.setLocalStateField("cursor", {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }, [awareness, canvasRef]);

  const clearCursor = useCallback(() => {
    awareness.setLocalStateField("cursor", null);
  }, [awareness]);

  return { broadcastCursor, clearCursor };
}
