import { ElementMoveable } from "@/components/editor/element-moveable";
import { useEditorState, useEditorStore, useSlideElements } from "@/lib/editor/use-editor";
import { useDragPositions, useMarqueeRect, useSnapLines } from "@/lib/editor/use-interaction-state";
import type { LiveRotation } from "@/lib/editor/use-live-overrides";

export function SnapGuides() {
  const { vLines, hLines } = useSnapLines();
  return (
    <>
      {vLines.map((x) => (
        <div key={`v${x}`} className="pointer-events-none absolute inset-y-0 z-40 w-px bg-[#3b82f6]" style={{ left: `${x}%` }} />
      ))}
      {hLines.map((y) => (
        <div key={`h${y}`} className="pointer-events-none absolute inset-x-0 z-40 h-px bg-[#3b82f6]" style={{ top: `${y}%` }} />
      ))}
    </>
  );
}

export function MarqueeBox({
  canvasRef,
  canvasAreaRef,
}: {
  canvasRef: React.RefObject<HTMLDivElement | null>;
  canvasAreaRef: React.RefObject<HTMLDivElement | null>;
}) {
  const rect = useMarqueeRect();
  const canvas = canvasRef.current;
  if (!rect || !canvas) return null;
  const cr = canvas.getBoundingClientRect();
  const ar = canvasAreaRef.current?.getBoundingClientRect();
  if (!ar) return null;
  const left = cr.left - ar.left + (rect.x / 100) * cr.width;
  const top = cr.top - ar.top + (rect.y / 100) * cr.height;
  const width = (rect.w / 100) * cr.width;
  const height = (rect.h / 100) * cr.height;
  if (Math.abs(width) < 2 && Math.abs(height) < 2) return null;
  return (
    <div
      className="pointer-events-none absolute z-50 rounded border border-[#3b82f6] bg-[#3b82f6]/10"
      style={{ left, top, width: Math.abs(width), height: Math.abs(height) }}
    />
  );
}

export function SelectionMoveable({
  elementNodes,
  container,
  effectiveScale,
  liveRotation,
  moveableActive,
  onRotationChange,
}: {
  elementNodes: ReadonlyMap<string, HTMLElement>;
  container: HTMLElement | null;
  effectiveScale: number;
  liveRotation: LiveRotation | null;
  moveableActive: React.RefObject<boolean>;
  onRotationChange: (rotation: LiveRotation) => void;
}) {
  const store = useEditorStore();
  const selectedIds = useEditorState((state) => state.selectedIds);
  const elements = useSlideElements();
  const dragPositions = useDragPositions();

  if (selectedIds.size !== 1) return null;
  const [selId] = selectedIds;
  const targetNode = elementNodes.get(selId);
  const selElement = elements.find((el) => el.id === selId);
  if (!targetNode || !selElement) return null;

  return (
    <ElementMoveable
      targetNode={targetNode}
      container={container}
      elementId={selId}
      effectiveScale={effectiveScale}
      geo={{ x: selElement.x, y: selElement.y, width: selElement.width, height: selElement.height }}
      dragPosition={dragPositions.get(selId)}
      rotation={liveRotation?.id === selId ? liveRotation.rotation : (selElement.props?.rotation ?? 0)}
      onInteractionStart={() => { moveableActive.current = true; }}
      onInteractionEnd={() => { moveableActive.current = false; }}
      onGeometryCommit={(id, geo) => store.setGeometry(id, geo)}
      onRotationChange={(id, rotation) => onRotationChange({ id, rotation })}
      onRotationCommit={(id, rotation) => store.setProps(id, { rotation })}
    />
  );
}
