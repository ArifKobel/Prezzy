import type { ElementProps, ElementType, SlideElement } from "@Prezzy/shared";
import { resolveSlideTheme } from "@Prezzy/shared/theme";
import { DESIGN_W, DESIGN_H, slideThemeStyle } from "@/components/slide-canvas";
import {
  ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator,
  ContextMenuShortcut, ContextMenuTrigger,
} from "@Prezzy/ui/components/context-menu";
import { cn } from "@Prezzy/ui/lib/utils";
import { useIsMutating } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@Prezzy/ui/components/button";
import { Spinner } from "@Prezzy/ui/components/spinner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@Prezzy/ui/components/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@Prezzy/ui/components/dropdown-menu";
import {
  ArrowLeftIcon, EllipsisIcon, ExternalLinkIcon, HeadingIcon, ImageIcon, PlayIcon,
  Redo2Icon, SquareIcon, Trash2Icon, TypeIcon, Undo2Icon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ELEMENT_DEFAULTS, applyToContentHtml } from "@/lib/editor/tiptap";
import { SLIDE_LAYOUTS } from "@/lib/slide-layouts";
import {
  setActiveEditorInstance, setEnterEditForSelection,
  type EditorInstance,
} from "@/lib/editor/editor-state";

import { ElementMoveable } from "@/components/editor/element-moveable";
import { PresenceAvatars } from "@/components/editor/presence-avatars";
import { RemotePresence } from "@/components/editor/remote-presence";
import { SlideStrip } from "@/components/editor/slide-strip";
import { LeftRail, type LeftPanel } from "@/components/editor/left-rail";
import { InsertPanel } from "@/components/editor/insert-panel";
import { DesignPanel } from "@/components/editor/design-panel";
import { ContextBar } from "@/components/editor/context-bar";
import { CanvasElement } from "@/components/editor/canvas-element";
import { FlowView } from "@/components/editor/flow-view";
import { EditableTitle } from "@/components/editor/editable-title";
import { ImageUrlDialog } from "@/components/editor/image-url-dialog";
import { NewSlideMenu } from "@/components/editor/new-slide-menu";
import { ZoomControls } from "@/components/editor/zoom-controls";
import {
  EditorActionsProvider, EditorStateProvider,
  type EditorActions, type EditorState as EditorCtxState,
} from "@/lib/editor/editor-context";
import {
  EditorContext, useEditorState, useEditorStore, useInteraction, useSlideElements,
} from "@/lib/editor/use-editor";
import type { ProviderStatus } from "@/lib/editor/provider";
import { useCanvasPointer } from "@/lib/editor/use-canvas-pointer";
import { useEditorDoc } from "@/lib/editor/use-editor-doc";
import { useImageUpload } from "@/lib/editor/use-image-upload";
import { type PresencePeer, useRemotePresence } from "@/lib/editor/use-presence";
import { useZoomPan } from "@/lib/editor/use-zoom-pan";
import { useMe } from "@/lib/api/auth";
import { usePresentation } from "@/lib/api/presentations";
import { useClearAllResponses } from "@/lib/api/interact";
import { isQuestion, sourceIdOf } from "@/lib/question";
import { useRealtime } from "@/lib/api/socket";
import type { Awareness } from "y-protocols/awareness";

export const Route = createFileRoute("/editor/$presentationId/")({
  component: EditorPage,
  validateSearch: (search: Record<string, unknown>): { slide?: string } => ({
    slide: typeof search.slide === "string" ? search.slide : undefined,
  }),
});

const INTERACTIVE_TYPES = new Set(["quiz", "wordcloud", "leaderboard", "qrcode"]);

type ElementSnapshot = Pick<SlideElement, "type" | "x" | "y" | "width" | "height" | "props">;

let elementClipboard: ElementSnapshot[] = [];

const EMPTY_POSITIONS: ReadonlyMap<string, { x: number; y: number }> = new Map();
const EMPTY_SNAP_LINES: { vLines: number[]; hLines: number[] } = { vLines: [], hLines: [] };

function EditorPage() {
  const { presentationId } = Route.useParams();
  return <EditorShell key={presentationId} pid={presentationId} />;
}

function EditorShell({ pid }: { pid: string }) {
  useRealtime(`presentation:${pid}`);
  const { store, interaction, awareness, ready, status } = useEditorDoc(pid);
  const contextValue = useMemo(() => ({ store, interaction }), [store, interaction]);

  if (status === "denied") {
    return <div className="flex h-full items-center justify-center bg-canvas"><p className="text-sm text-fg-subtle">Presentation not found.</p></div>;
  }
  if (!ready) {
    return <div className="flex h-full items-center justify-center gap-2.5 bg-canvas text-sm text-fg-subtle"><Spinner />Opening editor</div>;
  }

  return (
    <EditorContext.Provider value={contextValue}>
      <EditorBody pid={pid} status={status} awareness={awareness} />
    </EditorContext.Provider>
  );
}

function EditorBody({
  pid, status, awareness,
}: {
  pid: string;
  status: ProviderStatus;
  awareness: Awareness;
}) {
  const navigate = useNavigate();
  const store = useEditorStore();
  const interaction = useInteraction();

  const title = useEditorState((state) => state.title);
  const theme = useEditorState((state) => state.theme);
  const slides = useEditorState((state) => state.slides);
  const activeSlideId = useEditorState((state) => state.activeSlideId);
  const selectedIds = useEditorState((state) => state.selectedIds);
  const canUndo = useEditorState((state) => state.canUndo);
  const canRedo = useEditorState((state) => state.canRedo);
  const editingId = useEditorState((state) =>
    state.interaction.kind === "text" ? state.interaction.id : null,
  );
  const dragPositions = useEditorState((state) =>
    state.interaction.kind === "drag" ? state.interaction.positions : EMPTY_POSITIONS,
  );
  const snapLines = useEditorState((state) =>
    state.interaction.kind === "drag" ? state.interaction.snapLines : EMPTY_SNAP_LINES,
  );
  const marqueeRect = useEditorState((state) =>
    state.interaction.kind === "marquee" ? state.interaction.rect : null,
  );
  const allElements = useEditorState((state) => state.elements);
  const elements = useSlideElements();

  const activeSlide = slides.find((s) => s.id === activeSlideId) ?? null;

  const isMutating = useIsMutating() > 0;

  const { data: me } = useMe();
  const peers = useRemotePresence(awareness);
  const cursorSentAt = useRef(0);

  const { slide: slideParam } = Route.useSearch();

  useEffect(() => {
    if (slideParam) store.setActiveSlide(slideParam);
  }, [store, slideParam]);

  useEffect(() => {
    if (!activeSlideId) return;
    navigate({
      to: "/editor/$presentationId",
      params: { presentationId: pid },
      search: { slide: activeSlideId },
      replace: true,
    });
  }, [activeSlideId, navigate, pid]);

  const peersBySlide = useMemo(() => {
    const map = new Map<string, PresencePeer[]>();
    for (const peer of peers) {
      if (!peer.slideId) continue;
      const list = map.get(peer.slideId);
      if (list) list.push(peer);
      else map.set(peer.slideId, [peer]);
    }
    return map;
  }, [peers]);

  useEffect(() => {
    awareness.setLocalStateField("user", { name: me?.name ?? "Someone" });
  }, [awareness, me?.name]);

  useEffect(() => {
    awareness.setLocalStateField("slideId", activeSlideId);
  }, [awareness, activeSlideId]);

  useEffect(() => {
    awareness.setLocalStateField("selection", [...selectedIds]);
  }, [awareness, selectedIds]);

  const broadcastCursor = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const now = performance.now();
    if (now - cursorSentAt.current < 40) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    cursorSentAt.current = now;
    awareness.setLocalStateField("cursor", {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }, [awareness]);

  const clearCursor = useCallback(() => {
    awareness.setLocalStateField("cursor", null);
  }, [awareness]);

  const [activeEditor, setActiveEditorState] = useState<EditorInstance | null>(null);
  const [elementNodes, setElementNodes] = useState<Map<string, HTMLElement>>(new Map());
  const [liveRotation, setLiveRotation] = useState<{ id: string; rotation: number } | null>(null);
  const [livePropsPreview, setLivePropsPreview] = useState<{ id: string; props: ElementProps } | null>(null);
  const [leftPanel, setLeftPanel] = useState<LeftPanel>(null);
  const closeLeftPanel = useCallback(() => setLeftPanel(null), []);

  useEffect(() => {
    function onSlash(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      e.preventDefault();
      setView("slides");
      setLeftPanel("elements");
    }
    window.addEventListener("keydown", onSlash);
    return () => window.removeEventListener("keydown", onSlash);
  }, []);
  const [showLayoutPicker, setShowLayoutPicker] = useState(false);
  const [layoutTarget, setLayoutTarget] = useState<string | null>(null);
  const [view, setView] = useState<"slides" | "flow">("slides");
  const [confirmClear, setConfirmClear] = useState(false);
  const clearAllResponses = useClearAllResponses();
  const { data: presentation } = usePresentation(pid);

  const canvasRef = useRef<HTMLDivElement>(null);
  const canvasAreaRef = useRef<HTMLDivElement>(null);
  const moveableActive = useRef(false);

  const registerElementRef = useCallback((id: string, node: HTMLElement | null) => {
    setElementNodes((prev) => {
      if (node) {
        if (prev.get(id) === node) return prev;
        return new Map(prev).set(id, node);
      }
      if (!prev.has(id)) return prev;
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  }, []);

  useEffect(() => {
    setLiveRotation((prev) => (prev ? null : prev));
    setLivePropsPreview((prev) => (prev ? null : prev));
  }, [elements]);

  const setActiveEditor = useCallback((e: EditorInstance | null) => {
    setActiveEditorInstance(e);
    setActiveEditorState(e);
  }, []);

  const { userZoom, setUserZoom, panOffset, effectiveScale, resetZoom } = useZoomPan(canvasAreaRef);

  const updateImageSrc = useCallback(
    ({ id, src }: { id: string; src: string }) => store.setProps(id, { src }),
    [store],
  );

  const {
    uploadingImageId, imageUrlInput, setImageUrlInput,
    showImageUrlDialog, setShowImageUrlDialog, fileInputRef,
    handleImageUpload, handleImageUrlSubmit, triggerImageUpload, handleFileInputChange,
  } = useImageUpload({ updateImageSrc });

  const {
    handleElementPointerDown, handleCanvasPointerDown, didDragRef, didMarqueeRef,
  } = useCanvasPointer({ canvasRef, canvasAreaRef, store, interaction, moveableActive });

  const elementsBySlide = useMemo(() => {
    const map = new Map<string, SlideElement[]>();
    for (const el of allElements) {
      const list = map.get(el.slideId);
      if (list) list.push(el);
      else map.set(el.slideId, [el]);
    }
    return map;
  }, [allElements]);

  const deleteElements = useCallback((ids: Iterable<string>) => {
    store.removeElements([...ids]);
  }, [store]);

  const persistContent = useCallback((id: string, html: string) => {
    const cleaned = html.replace(/(<p>(\s|<br[^>]*>)*<\/p>\s*)+$/, "").trim() || html;
    const previous = store.getState().elements.find((el) => el.id === id)?.props?.content ?? "";
    if (previous === cleaned) return;
    store.setProps(id, { content: cleaned });
  }, [store]);

  const pasteElements = useCallback((source: ElementSnapshot[], offset = 3) => {
    const state = store.getState();
    if (!state.activeSlideId) return;
    let hasInteractive = state.elements.some(
      (el) => el.slideId === state.activeSlideId && INTERACTIVE_TYPES.has(el.type),
    );
    const created: string[] = [];
    for (const c of source) {
      if (INTERACTIVE_TYPES.has(c.type)) {
        if (hasInteractive) continue;
        hasInteractive = true;
      }
      const id = store.addElement({
        type: c.type,
        x: Math.min(c.x + offset, 95),
        y: Math.min(c.y + offset, 95),
        width: c.width,
        height: c.height,
        props: c.props ?? undefined,
      });
      if (id) created.push(id);
    }
    if (created.length > 0) store.selectMany(created);
  }, [store]);

  const insertElement = useCallback((
    type: ElementType,
    overrides?: { props?: ElementProps; width?: number; height?: number },
  ): string | null => {
    const state = store.getState();
    if (!state.activeSlideId) return null;
    const hasInteractive = state.elements.some(
      (el) => el.slideId === state.activeSlideId && INTERACTIVE_TYPES.has(el.type),
    );
    if (INTERACTIVE_TYPES.has(type) && hasInteractive) return null;
    const d = ELEMENT_DEFAULTS[type];
    const width = overrides?.width ?? d.width;
    const height = overrides?.height ?? d.height;
    const props: ElementProps = { ...(d.content ? { content: d.content } : {}), ...overrides?.props };
    return store.addElement({
      type,
      x: Math.max(0, Math.min(d.x, 100 - width)),
      y: Math.max(0, Math.min(d.y, 100 - height)),
      width,
      height,
      props: Object.keys(props).length > 0 ? props : undefined,
    }) ?? null;
  }, [store]);

  const handleAddElement = useCallback((type: ElementType) => { insertElement(type); }, [insertElement]);

  const insertImage = useCallback((source: "upload" | "url") => {
    const id = insertElement("image");
    if (!id) return;
    if (source === "upload") triggerImageUpload(id);
    else { setShowImageUrlDialog(id); setImageUrlInput(""); }
  }, [insertElement, triggerImageUpload, setShowImageUrlDialog, setImageUrlInput]);

  const handleFitHeight = useCallback((id: string, height: number) => {
    const el = store.getState().elements.find((item) => item.id === id);
    if (!el) return;
    store.silently(() => {
      store.setGeometry(id, { x: el.x, y: el.y, width: el.width, height });
      store.setProps(id, { heightFitted: true });
    });
  }, [store]);

  const handleDuplicateElement = useCallback((el: SlideElement) => {
    pasteElements([el]);
  }, [pasteElements]);

  function handleAddSlide(afterSlideId?: string) {
    store.addSlide(afterSlideId);
  }

  const closeLayoutPicker = useCallback(() => setShowLayoutPicker(false), []);

  function handlePickLayout(layoutId: string) {
    const layout = SLIDE_LAYOUTS.find((l) => l.id === layoutId);
    if (!layout) return;
    setShowLayoutPicker(false);
    store.addSlide();
    for (const slot of layout.slots) {
      store.addElement({
        type: slot.type,
        x: slot.x,
        y: slot.y,
        width: slot.width,
        height: slot.height,
        props: slot.props,
      });
    }
    store.clearSelection();
  }

  function handleApplyLayout(layoutId: string) {
    const layout = SLIDE_LAYOUTS.find((l) => l.id === layoutId);
    const slideId = layoutTarget;
    setLayoutTarget(null);
    if (!layout || !slideId) return;
    const onSlide = store.getState().elements
      .filter((el) => el.slideId === slideId && !INTERACTIVE_TYPES.has(el.type))
      .sort((a, b) => a.y - b.y || a.x - b.x);
    const used = new Set<string>();
    for (const slot of layout.slots) {
      const match = onSlide.find((el) => !used.has(el.id) && el.type === slot.type);
      const geo = { x: slot.x, y: slot.y, width: slot.width, height: slot.height };
      if (match) {
        used.add(match.id);
        store.setGeometry(match.id, geo);
      } else {
        store.addElement({ type: slot.type, ...geo, props: slot.props });
      }
    }
    store.clearSelection();
  }

  function handleDuplicateSlide(slideId: string) {
    store.duplicateSlide(slideId);
  }

  function handleDeleteSlide(slideId: string) {
    store.removeSlide(slideId);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if ((e.target as HTMLElement)?.closest?.(".ProseMirror")) return;

      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        store.undo();
      }
      if (mod && e.key === "z" && e.shiftKey) {
        e.preventDefault();
        store.redo();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [store]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.closest?.(".ProseMirror")) return;
      const state = store.getState();
      if (state.interaction.kind === "text") return;
      const mod = e.metaKey || e.ctrlKey;
      const slideElements = state.elements.filter((el) => el.slideId === state.activeSlideId);
      const selected = slideElements.filter((el) => state.selectedIds.has(el.id));

      if ((e.key === "Delete" || e.key === "Backspace") && selected.length > 0) {
        deleteElements(state.selectedIds);
        return;
      }
      if (e.key === "Escape") {
        if (showImageUrlDialog) { setShowImageUrlDialog(null); return; }
        interaction.escape();
        return;
      }
      if (mod && e.key === "a") {
        e.preventDefault();
        store.selectMany(slideElements.map((el) => el.id));
        return;
      }
      if (mod && (e.key === "b" || e.key === "i" || e.key === "u")) {
        const textEls = selected.filter((el) => el.type === "heading" || el.type === "text");
        if (textEls.length > 0) {
          e.preventDefault();
          for (const el of textEls) {
            const html = applyToContentHtml(el.props?.content ?? "", (ed) => {
              if (e.key === "b") ed.chain().toggleBold().run();
              else if (e.key === "i") ed.chain().toggleItalic().run();
              else ed.chain().toggleUnderline().run();
            });
            persistContent(el.id, html);
          }
          return;
        }
      }
      if (mod && e.key === "d" && selected.length > 0) {
        e.preventDefault();
        pasteElements(selected);
        return;
      }
      if (mod && (e.key === "c" || e.key === "x") && selected.length > 0) {
        e.preventDefault();
        elementClipboard = selected.map((el) => ({
          type: el.type, x: el.x, y: el.y, width: el.width, height: el.height,
          props: el.props ? { ...el.props } : null,
        }));
        if (e.key === "x") deleteElements(state.selectedIds);
        return;
      }
      if (mod && e.key === "v" && elementClipboard.length > 0) {
        e.preventDefault();
        pasteElements(elementClipboard);
        return;
      }
      if (!mod && e.key.startsWith("Arrow") && selected.length > 0) {
        e.preventDefault();
        const step = e.shiftKey ? 5 : 1;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        if (dx === 0 && dy === 0) return;
        store.moveElements(selected.map((el) => ({ id: el.id, x: el.x + dx, y: el.y + dy })));
        return;
      }
      if (!mod && (e.key === "[" || e.key === "]") && selected.length === 1) {
        store.reorderElement(selected[0].id, e.key === "]" ? "forward" : "backward");
        return;
      }
      if (e.key === "PageDown" || e.key === "PageUp") {
        e.preventDefault();
        if (state.slides.length === 0) return;
        const idx = state.slides.findIndex((s) => s.id === state.activeSlideId);
        const next = state.slides[idx + (e.key === "PageDown" ? 1 : -1)];
        if (next) store.setActiveSlide(next.id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [store, interaction, deleteElements, persistContent, pasteElements, showImageUrlDialog, setShowImageUrlDialog]);

  const hasInteractiveElement = elements.some((el) => INTERACTIVE_TYPES.has(el.type));

  const selectedTextEl = selectedIds.size === 1
    ? elements.find((el) => selectedIds.has(el.id) && (el.type === "heading" || el.type === "text"))
    : undefined;
  const selectedEl = selectedIds.size === 1
    ? elements.find((el) => selectedIds.has(el.id))
    : undefined;

  const selectedQuestion = selectedEl && isQuestion(selectedEl) ? selectedEl : undefined;
  const questionKey = selectedQuestion ? sourceIdOf(selectedQuestion) : null;
  const questionSteps = useMemo(() => {
    const stages = new Set(
      allElements
        .filter((el) => isQuestion(el) && el.props?.sourceId === questionKey)
        .map((el) => el.props?.stage),
    );
    return { question: stages.has("question"), results: stages.has("results") };
  }, [allElements, questionKey]);

  const selectedTextElId = selectedTextEl?.id ?? null;
  useEffect(() => {
    setEnterEditForSelection(selectedTextElId ? () => store.startEditing(selectedTextElId) : null);
  }, [selectedTextElId, store]);

  const editorActions: EditorActions = useMemo(() => ({
    updatePosition: ({ id, x, y }) => store.moveElements([{ id, x, y }]),
    updateGeometry: ({ id, x, y, width, height }) => store.setGeometry(id, { x, y, width, height }),
    updateProps: ({ id, props }) => store.setProps(id, props),
    previewProps: (args) => setLivePropsPreview(args),
    updateImageSrc,
    removeElement: ({ id }) => store.removeElements([id]),
    deleteElement: (id) => store.removeElements([id]),
    triggerImageUpload,
    showImageUrlDialog: (id, src) => { setShowImageUrlDialog(id); setImageUrlInput(src ?? ""); },
    handleImageUpload,
    addElement: handleAddElement,
    insertElement: (type, overrides) => { insertElement(type, overrides); },
    insertImage,
    addQuestion: (kind) => { setView("slides"); store.addQuestion(kind); },
    deselect: () => store.clearSelection(),
  }), [store, updateImageSrc, triggerImageUpload, setShowImageUrlDialog, setImageUrlInput, handleImageUpload, handleAddElement, insertElement, insertImage]);

  const editorCtxState: EditorCtxState = useMemo(() => ({
    activeSlideId,
    uploadingImageId,
    hasInteractiveElement,
  }), [activeSlideId, uploadingImageId, hasInteractiveElement]);

  const presentHref = `/present/${pid}${activeSlideId ? `?slide=${activeSlideId}` : ""}`;

  return (
    <div className="relative h-full overflow-hidden bg-canvas">

      {view === "flow" && (
        <div className="absolute inset-0">
          <FlowView
            slides={slides}
            elementsBySlide={elementsBySlide}
            activeSlideId={activeSlideId}
            theme={theme}
            onOpen={(id) => { store.setActiveSlide(id); setView("slides"); }}
          />
        </div>
      )}

        <div
          ref={canvasAreaRef}
          className={cn(
            "absolute inset-0 overflow-hidden bg-canvas bg-[radial-gradient(var(--color-line)_1px,transparent_1px)] [background-size:20px_20px]",
            view === "flow" && "hidden",
          )}
          onClick={() => {
            if (didMarqueeRef.current) { didMarqueeRef.current = false; return; }
            store.clearSelection();
            store.stopEditing();
          }}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={broadcastCursor}
          onPointerLeave={clearCursor}
        >
          <ContextMenu>
          <ContextMenuTrigger
            ref={canvasRef}
            className="relative overflow-hidden rounded-sm shadow-[0_1px_2px_rgba(0,0,0,0.06),0_12px_32px_rgba(0,0,0,0.08)] ring-1 ring-black/5"
            style={{
              display: "block", position: "absolute",
              width: DESIGN_W, height: DESIGN_H,
              left: `calc(50% + ${panOffset.x + (leftPanel ? 150 : 0)}px)`, top: `calc(50% + ${panOffset.y}px)`,
              transform: `translate(-50%, -50%) scale(${effectiveScale})`,
              transformOrigin: "center",
              ...slideThemeStyle(resolveSlideTheme(theme, activeSlide?.bg)),
            }}
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              if (didMarqueeRef.current) { didMarqueeRef.current = false; return; }
              store.clearSelection();
              store.stopEditing();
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
                  el={livePropsPreview?.id === el.id ? { ...el, props: { ...el.props, ...livePropsPreview.props } } : el}
                  theme={resolveSlideTheme(theme, activeSlide?.bg)}
                  joinCode={presentation?.joinCode}
                  onQuestionChange={(patch) => store.setProps(el.id, patch)}
                  isSelected={selectedIds.has(el.id)}
                  isEditing={editingId === el.id}
                  multiSelected={selectedIds.size > 1}
                  dragOverride={dragPositions.get(el.id)}
                  rotationOverride={liveRotation?.id === el.id ? liveRotation.rotation : undefined}
                  uploadingImageId={uploadingImageId}
                  registerRef={registerElementRef}
                  onPointerDown={handleElementPointerDown}
                  onSelect={(id) => {
                    if (didDragRef.current) { didDragRef.current = false; return; }
                    store.select(id);
                  }}
                  onStartEditing={(id) => store.startEditing(id)}
                  onStopEditing={() => store.stopEditing()}
                  onPersistContent={persistContent}
                  setActiveEditor={setActiveEditor}
                  onImageUpload={handleImageUpload}
                  onTriggerImageUpload={triggerImageUpload}
                  onShowImageUrlDialog={(id, src) => { setShowImageUrlDialog(id); setImageUrlInput(src ?? ""); }}
                  onDuplicate={handleDuplicateElement}
                  onDelete={(id) => deleteElements([id])}
                  onFitHeight={handleFitHeight}
                  updateProps={(args) => store.setProps(args.id, args.props)}
                  updateImageSrc={updateImageSrc}
                  reorderElement={(args) => store.reorderElement(args.id, args.action)}
                />
              ))
            )}

            <RemotePresence peers={peers} activeSlideId={activeSlideId} elements={elements} />

            {snapLines.vLines.map((x) => (
              <div key={`v${x}`} className="pointer-events-none absolute inset-y-0 z-40 w-px bg-[#3b82f6]" style={{ left: `${x}%` }} />
            ))}
            {snapLines.hLines.map((y) => (
              <div key={`h${y}`} className="pointer-events-none absolute inset-x-0 z-40 h-px bg-[#3b82f6]" style={{ top: `${y}%` }} />
            ))}
            {selectedIds.size === 1 && (() => {
              const selId = [...selectedIds][0];
              const targetNode = elementNodes.get(selId);
              const selElement = elements.find((el) => el.id === selId);
              if (!targetNode || !selElement) return null;
              const prevGeo = { x: selElement.x, y: selElement.y, width: selElement.width, height: selElement.height };
              const prevRotation = selElement.props?.rotation ?? 0;
              return (
                <ElementMoveable
                  targetNode={targetNode}
                  container={canvasRef.current}
                  elementId={selId}
                  effectiveScale={effectiveScale}
                  geo={prevGeo}
                  dragPosition={dragPositions.get(selId)}
                  rotation={liveRotation?.id === selId ? liveRotation.rotation : prevRotation}
                  onInteractionStart={() => { moveableActive.current = true; }}
                  onInteractionEnd={() => { moveableActive.current = false; }}
                  onGeometryCommit={(id, geo) => store.setGeometry(id, geo)}
                  onRotationChange={(id, rotation) => setLiveRotation({ id, rotation })}
                  onRotationCommit={(id, rotation) => store.setProps(id, { rotation })}
                />
              );
            })()}
          </ContextMenuTrigger>

          <ContextMenuContent>
            <ContextMenuItem onClick={() => handleAddElement("heading")}><HeadingIcon className="size-3.5" /> Add heading</ContextMenuItem>
            <ContextMenuItem onClick={() => handleAddElement("text")}><TypeIcon className="size-3.5" /> Add text</ContextMenuItem>
            <ContextMenuItem onClick={() => handleAddElement("image")}><ImageIcon className="size-3.5" /> Add image</ContextMenuItem>
            <ContextMenuItem onClick={() => handleAddElement("shape")}><SquareIcon className="size-3.5" /> Add shape</ContextMenuItem>
            {selectedIds.size > 0 && (
              <>
                <ContextMenuSeparator />
                <ContextMenuItem variant="destructive" onClick={() => deleteElements(selectedIds)}>
                  <Trash2Icon className="size-3.5" /> Delete selected
                  <ContextMenuShortcut>Del</ContextMenuShortcut>
                </ContextMenuItem>
              </>
            )}
          </ContextMenuContent>
          </ContextMenu>

          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileInputChange} />

          {showImageUrlDialog && (
            <ImageUrlDialog
              value={imageUrlInput}
              onChange={setImageUrlInput}
              onSubmit={() => handleImageUrlSubmit(showImageUrlDialog)}
              onClose={() => setShowImageUrlDialog(null)}
            />
          )}

          {showLayoutPicker && (
            <NewSlideMenu
              onPickLayout={handlePickLayout}
              onAddQuestion={(kind) => { setShowLayoutPicker(false); store.addQuestion(kind); }}
              onClose={closeLayoutPicker}
            />
          )}
          {layoutTarget && (
            <NewSlideMenu
              mode="change"
              onPickLayout={handleApplyLayout}
              onAddQuestion={() => {}}
              onClose={() => setLayoutTarget(null)}
            />
          )}

          {marqueeRect && canvasRef.current && (() => {
            const cr = canvasRef.current!.getBoundingClientRect();
            const ar = canvasAreaRef.current?.getBoundingClientRect();
            if (!ar) return null;
            const left   = cr.left - ar.left + (marqueeRect.x / 100) * cr.width;
            const top    = cr.top  - ar.top  + (marqueeRect.y / 100) * cr.height;
            const width  = (marqueeRect.w / 100) * cr.width;
            const height = (marqueeRect.h / 100) * cr.height;
            if (Math.abs(width) < 2 && Math.abs(height) < 2) return null;
            return <div className="pointer-events-none absolute z-50 rounded border border-[#3b82f6] bg-[#3b82f6]/10" style={{ left, top, width: Math.abs(width), height: Math.abs(height) }} />;
          })()}


        </div>

      <div className="absolute left-3 top-3 z-40 flex h-11 items-center gap-0.5 pl-1.5 pr-1.5 rounded-[10px] border border-hairline bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <button
          type="button"
          onClick={() => navigate({ to: "/dashboard" })}
          className="rounded-md px-1.5 py-1 text-md font-bold tracking-tight text-fg-strong transition-colors hover:bg-tint"
          title="Back to dashboard"
        >
          prezzy
        </button>
        <span className="mx-1.5 h-[18px] w-px bg-hairline" />
        <div className="flex min-w-0 items-baseline gap-2 pr-1">
          <EditableTitle title={title} onRename={(next) => store.setTitle(next)} />
          <span className="shrink-0 text-2xs text-fg-muted">
            {status === "offline" ? "Offline" : status === "connecting" ? "Syncing" : isMutating ? "Saving" : "Saved"}
          </span>
        </div>
        <div className="mr-0.5 flex rounded-md bg-recessed p-0.5">
          {(["slides", "flow"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setView(mode)}
              className={cn(
                "h-7 rounded-[5px] px-3 text-xs text-fg-subtle transition-colors hover:text-fg-strong",
                view === mode && "bg-surface font-medium text-fg-strong shadow-xs",
              )}
            >
              {mode === "slides" ? "Slides" : "Flow"}
            </button>
          ))}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="icon" className="size-[30px] text-fg-subtle" aria-label="More" />}
          >
            <EllipsisIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-auto min-w-56 whitespace-nowrap">
            <DropdownMenuItem onClick={() => navigate({ to: "/dashboard" })}><ArrowLeftIcon /> Back to dashboard</DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.open(presentHref, "_blank")}><ExternalLinkIcon /> Present in a new window</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => setConfirmClear(true)}><Trash2Icon /> Clear audience responses</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="absolute right-3 top-3 z-40 flex h-11 items-center gap-1 pl-2.5 pr-1.5 rounded-[10px] border border-hairline bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <PresenceAvatars peers={peers} />
        <Button variant="ghost" size="icon" className="size-8 text-fg-subtle" onClick={() => store.undo()} disabled={!canUndo} title="Undo (Ctrl Z)" aria-label="Undo">
          <Undo2Icon />
        </Button>
        <Button variant="ghost" size="icon" className="size-8 text-fg-subtle" onClick={() => store.redo()} disabled={!canRedo} title="Redo (Ctrl Shift Z)" aria-label="Redo">
          <Redo2Icon />
        </Button>
        <span className="mx-1 h-[18px] w-px bg-hairline" />
        <Button size="sm" onClick={() => navigate({ to: presentHref })}>
          <PlayIcon className="fill-current" />
          Present
        </Button>
      </div>

      {view === "slides" && (
        <>
          <EditorActionsProvider value={editorActions}>
          <EditorStateProvider value={editorCtxState}>
            <ContextBar
              className="absolute left-1/2 top-3 z-40 -translate-x-1/2"
              theme={theme}
              slide={activeSlide ?? null}
              slideNumber={slides.findIndex((sl) => sl.id === activeSlideId) + 1}
              selected={elements.filter((el) => selectedIds.has(el.id))}
              editor={activeEditor}
              questionSteps={questionSteps}
              uploadingImageId={uploadingImageId}
              designOpen={leftPanel === "design"}
              onOpenDesign={() => setLeftPanel((p) => (p === "design" ? null : "design"))}
              onSetSlideBg={(id, bg) => store.setSlideBg(id, bg)}
              onUpdateProps={(id, patch) => store.setProps(id, patch)}
              onPersistContent={persistContent}
              onToggleQuestionStep={(key, stage, on) => store.setQuestionStep(key, stage, on)}
              onDuplicate={handleDuplicateElement}
              onReorder={(id, action) => store.reorderElement(id, action)}
              onDelete={(ids) => deleteElements(ids)}
              onUploadImage={triggerImageUpload}
              onImageFromLink={(id, src) => { setShowImageUrlDialog(id); setImageUrlInput(src ?? ""); }}
            />
            <LeftRail active={leftPanel} onChange={setLeftPanel} className="absolute left-3 top-1/2 z-40 -translate-y-1/2" />
            {(leftPanel === "text" || leftPanel === "elements" || leftPanel === "media") && (
              <InsertPanel key={leftPanel} panel={leftPanel} onClose={closeLeftPanel} className="absolute bottom-[96px] left-[80px] top-[68px] z-40" />
            )}
            {leftPanel === "design" && (
              <DesignPanel theme={theme} onUpdate={(t) => store.setTheme(t)} onClose={closeLeftPanel} className="absolute bottom-[96px] left-[80px] top-[68px] z-40" />
            )}
          </EditorStateProvider>
          </EditorActionsProvider>

          <div className="absolute bottom-3 left-1/2 z-40 -translate-x-1/2">
            <SlideStrip
              slides={slides}
              activeSlideId={activeSlideId}
              elementsBySlide={elementsBySlide}
              peersBySlide={peersBySlide}
              onSwitchSlide={(id) => store.setActiveSlide(id)}
              onAddSlide={handleAddSlide}
              onDuplicateSlide={handleDuplicateSlide}
              onDeleteQuestion={(id) => store.removeQuestion(id)}
              onChangeLayout={(id) => {
                store.setActiveSlide(id);
                setLayoutTarget(id);
              }}
              onDeleteSlide={handleDeleteSlide}
              onReorderSlides={(ids) => store.reorderSlides(ids)}
              onPickLayout={() => setShowLayoutPicker(true)}
              theme={theme}
            />
          </div>

          <ZoomControls zoom={userZoom} setZoom={setUserZoom} onReset={resetZoom} />
        </>
      )}

      <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear audience responses?</DialogTitle>
            <DialogDescription>Every vote, word and quiz score in this presentation is deleted. This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirmClear(false)}>Cancel</Button>
            <Button variant="danger" onClick={() => { clearAllResponses({ presentationId: pid }); setConfirmClear(false); }}>Clear responses</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
