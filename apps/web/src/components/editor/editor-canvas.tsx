import type { SlideElement } from "@Prezzy/shared";
import { resolveSlideTheme } from "@Prezzy/shared/theme";
import { ContextMenu, ContextMenuTrigger } from "@Prezzy/ui/components/context-menu";
import { cn } from "@Prezzy/ui/lib/utils";

import { CanvasContextMenuContent } from "@/components/editor/canvas-context-menu";
import { CanvasElement } from "@/components/editor/canvas-element";
import { MarqueeBox, SelectionMoveable, SnapGuides } from "@/components/editor/canvas-overlays";
import { RemotePresence } from "@/components/editor/remote-presence";
import { DESIGN_H, DESIGN_W, slideThemeStyle } from "@/components/slide-canvas";
import type { EditorInstance } from "@/lib/editor/editor-state";
import type { useCanvasPointer } from "@/lib/editor/use-canvas-pointer";
import { useEditorState, useEditorStore, useSlideElements } from "@/lib/editor/use-editor";
import type { ElementActions } from "@/lib/editor/use-element-actions";
import { useDragPositions, useEditingId } from "@/lib/editor/use-interaction-state";
import type { LivePropsPreview, LiveRotation } from "@/lib/editor/use-live-overrides";
import type { PresencePeer } from "@/lib/editor/use-presence";

const LEFT_PANEL_SHIFT = 150;

export interface CanvasImageHandlers {
  uploadingImageId: string | null;
  handleImageUpload: (file: File, id: string) => void;
  triggerImageUpload: (id: string) => void;
  openImageUrlDialog: (id: string, currentSrc?: string) => void;
  updateImageSrc: (args: { id: string; src: string }) => void;
}

export function EditorCanvas({
  canvasAreaRef,
  canvasRef,
  hidden,
  leftPanelOpen,
  panOffset,
  effectiveScale,
  pointer,
  moveableActive,
  onCursorMove,
  onCursorLeave,
  peers,
  joinCode,
  actions,
  image,
  elementNodes,
  registerElementRef,
  liveRotation,
  onLiveRotation,
  livePropsPreview,
  setActiveEditor,
  children,
}: {
  canvasAreaRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLDivElement | null>;
  hidden: boolean;
  leftPanelOpen: boolean;
  panOffset: { x: number; y: number };
  effectiveScale: number;
  pointer: ReturnType<typeof useCanvasPointer>;
  moveableActive: React.RefObject<boolean>;
  onCursorMove: (e: React.PointerEvent<HTMLElement>) => void;
  onCursorLeave: () => void;
  peers: PresencePeer[];
  joinCode: string | null | undefined;
  actions: ElementActions;
  image: CanvasImageHandlers;
  elementNodes: ReadonlyMap<string, HTMLElement>;
  registerElementRef: (id: string, node: HTMLElement | null) => void;
  liveRotation: LiveRotation | null;
  onLiveRotation: (rotation: LiveRotation) => void;
  livePropsPreview: LivePropsPreview | null;
  setActiveEditor: (editor: EditorInstance | null) => void;
  children?: React.ReactNode;
}) {
  const store = useEditorStore();
  const theme = useEditorState((state) => state.theme);
  const activeSlideId = useEditorState((state) => state.activeSlideId);
  const activeSlide = useEditorState((state) => state.slides.find((s) => s.id === state.activeSlideId) ?? null);
  const selectedIds = useEditorState((state) => state.selectedIds);
  const editingId = useEditingId();
  const dragPositions = useDragPositions();
  const elements = useSlideElements();
  const slideTheme = resolveSlideTheme(theme, activeSlide?.bg);
  const { handleCanvasPointerDown, handleElementPointerDown, didDragRef, didMarqueeRef } = pointer;

  const clearOnClick = () => {
    if (didMarqueeRef.current) { didMarqueeRef.current = false; return; }
    store.clearSelection();
    store.stopEditing();
  };

  const withPreview = (el: SlideElement): SlideElement =>
    livePropsPreview?.id === el.id ? { ...el, props: { ...el.props, ...livePropsPreview.props } } : el;

  return (
    <div
      ref={canvasAreaRef}
      className={cn(
        "absolute inset-0 overflow-hidden bg-canvas bg-[radial-gradient(var(--color-line)_1px,transparent_1px)] [background-size:20px_20px]",
        hidden && "hidden",
      )}
      onClick={clearOnClick}
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={onCursorMove}
      onPointerLeave={onCursorLeave}
    >
      <ContextMenu>
        <ContextMenuTrigger
          ref={canvasRef}
          className="relative overflow-hidden rounded-sm shadow-[0_1px_2px_rgba(0,0,0,0.06),0_12px_32px_rgba(0,0,0,0.08)] ring-1 ring-black/5"
          style={{
            display: "block", position: "absolute",
            width: DESIGN_W, height: DESIGN_H,
            left: `calc(50% + ${panOffset.x + (leftPanelOpen ? LEFT_PANEL_SHIFT : 0)}px)`, top: `calc(50% + ${panOffset.y}px)`,
            transform: `translate(-50%, -50%) scale(${effectiveScale})`,
            transformOrigin: "center",
            ...slideThemeStyle(slideTheme),
          }}
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            clearOnClick();
          }}
        >
          {!activeSlide ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-sm text-fg-muted">No slide selected</p>
            </div>
          ) : elements.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 select-none">
              <p className="text-sm opacity-40 [color:var(--slide-muted)]">Empty slide. Add text, an image or a question from the panel.</p>
            </div>
          ) : (
            elements.map((el) => (
              <CanvasElement
                key={el.id}
                el={withPreview(el)}
                theme={slideTheme}
                joinCode={joinCode}
                onQuestionChange={(patch) => store.setProps(el.id, patch)}
                isSelected={selectedIds.has(el.id)}
                isEditing={editingId === el.id}
                multiSelected={selectedIds.size > 1}
                dragOverride={dragPositions.get(el.id)}
                rotationOverride={liveRotation?.id === el.id ? liveRotation.rotation : undefined}
                uploadingImageId={image.uploadingImageId}
                registerRef={registerElementRef}
                onPointerDown={handleElementPointerDown}
                onSelect={(id) => {
                  if (didDragRef.current) { didDragRef.current = false; return; }
                  store.select(id);
                }}
                onStartEditing={(id) => store.startEditing(id)}
                onStopEditing={() => store.stopEditing()}
                onPersistContent={actions.persistContent}
                setActiveEditor={setActiveEditor}
                onImageUpload={image.handleImageUpload}
                onTriggerImageUpload={image.triggerImageUpload}
                onShowImageUrlDialog={image.openImageUrlDialog}
                onDuplicate={actions.duplicateElement}
                onDelete={(id) => actions.deleteElements([id])}
                onFitHeight={actions.fitHeight}
                updateProps={(args) => store.setProps(args.id, args.props)}
                updateImageSrc={image.updateImageSrc}
                reorderElement={(args) => store.reorderElement(args.id, args.action)}
              />
            ))
          )}

          <RemotePresence peers={peers} activeSlideId={activeSlideId} elements={elements} />
          <SnapGuides />
          <SelectionMoveable
            elementNodes={elementNodes}
            container={canvasRef.current}
            effectiveScale={effectiveScale}
            liveRotation={liveRotation}
            moveableActive={moveableActive}
            onRotationChange={onLiveRotation}
          />
        </ContextMenuTrigger>

        <CanvasContextMenuContent
          hasSelection={selectedIds.size > 0}
          onAdd={actions.addElement}
          onDeleteSelected={() => actions.deleteElements(selectedIds)}
        />
      </ContextMenu>

      {children}

      <MarqueeBox canvasRef={canvasRef} canvasAreaRef={canvasAreaRef} />
    </div>
  );
}
