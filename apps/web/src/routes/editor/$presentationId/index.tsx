import { Spinner } from "@Prezzy/ui/components/spinner";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useMemo, useRef } from "react";
import type { Awareness } from "y-protocols/awareness";

import { ContextBar } from "@/components/editor/context-bar";
import { DesignPanel } from "@/components/editor/design-panel";
import { EditorCanvas } from "@/components/editor/editor-canvas";
import { EditorActionsIsland, EditorTitleIsland } from "@/components/editor/editor-header";
import { FlowView } from "@/components/editor/flow-view";
import { ImageUrlDialog } from "@/components/editor/image-url-dialog";
import { InsertPanel } from "@/components/editor/insert-panel";
import { LeftRail } from "@/components/editor/left-rail";
import { NewSlideMenu } from "@/components/editor/new-slide-menu";
import { SlideDock } from "@/components/editor/slide-dock";
import { ZoomControls } from "@/components/editor/zoom-controls";
import { useMe } from "@/lib/api/auth";
import { usePresentation } from "@/lib/api/presentations";
import { useRealtime } from "@/lib/api/socket";
import { EditorActionsProvider, EditorStateProvider } from "@/lib/editor/editor-context";
import { setActiveEditorInstance, useActiveEditorInstance } from "@/lib/editor/editor-state";
import { hasInteractive } from "@/lib/editor/element-rules";
import { groupBy } from "@/lib/editor/group-by";
import type { ProviderStatus } from "@/lib/editor/provider";
import { useCanvasPointer } from "@/lib/editor/use-canvas-pointer";
import { EditorContext, useEditorState, useEditorStore, useInteraction, useSlideElements } from "@/lib/editor/use-editor";
import { useEditorActionsValue } from "@/lib/editor/use-editor-actions-value";
import { useEditorDoc } from "@/lib/editor/use-editor-doc";
import { useEditorShortcuts } from "@/lib/editor/use-editor-shortcuts";
import { useEditorView } from "@/lib/editor/use-editor-view";
import { useElementActions } from "@/lib/editor/use-element-actions";
import { useElementNodes } from "@/lib/editor/use-element-nodes";
import { useImageUpload } from "@/lib/editor/use-image-upload";
import { useLiveOverrides } from "@/lib/editor/use-live-overrides";
import { usePresenceBroadcast } from "@/lib/editor/use-presence-broadcast";
import { useRegisterEnterEdit } from "@/lib/editor/use-register-enter-edit";
import { useRemotePresence } from "@/lib/editor/use-presence";
import { useSlideActions } from "@/lib/editor/use-slide-actions";
import { useSlideUrlSync } from "@/lib/editor/use-slide-url-sync";
import { useZoomPan } from "@/lib/editor/use-zoom-pan";
import { isQuestion, questionStepsOf, sourceIdOf } from "@/lib/question";

export const Route = createFileRoute("/editor/$presentationId/")({
  component: EditorPage,
  validateSearch: (search: Record<string, unknown>): { slide?: string } => ({
    slide: typeof search.slide === "string" ? search.slide : undefined,
  }),
});

const SIDE_PANEL_CLASS = "absolute bottom-[96px] left-[80px] top-[68px] z-40";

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

function EditorBody({ pid, status, awareness }: { pid: string; status: ProviderStatus; awareness: Awareness }) {
  const store = useEditorStore();
  const interaction = useInteraction();
  const theme = useEditorState((state) => state.theme);
  const slides = useEditorState((state) => state.slides);
  const activeSlideId = useEditorState((state) => state.activeSlideId);
  const selectedIds = useEditorState((state) => state.selectedIds);
  const allElements = useEditorState((state) => state.elements);
  const elements = useSlideElements();
  const activeSlide = slides.find((s) => s.id === activeSlideId) ?? null;

  const canvasRef = useRef<HTMLDivElement>(null);
  const canvasAreaRef = useRef<HTMLDivElement>(null);
  const moveableActive = useRef(false);

  const { data: me } = useMe();
  const { data: presentation } = usePresentation(pid);
  const peers = useRemotePresence(awareness);
  const { broadcastCursor, clearCursor } = usePresenceBroadcast({
    awareness, name: me?.name, slideId: activeSlideId, selectedIds, canvasRef,
  });
  useSlideUrlSync({ store, presentationId: pid, slideParam: Route.useSearch().slide, activeSlideId });

  const { view, setView, showSlides, leftPanel, setLeftPanel, closeLeftPanel, toggleDesignPanel } = useEditorView();
  const activeEditor = useActiveEditorInstance();
  const { elementNodes, registerElementRef } = useElementNodes();
  const { liveRotation, setLiveRotation, livePropsPreview, setLivePropsPreview } = useLiveOverrides(elements);
  const { userZoom, setUserZoom, panOffset, effectiveScale, resetZoom } = useZoomPan(canvasAreaRef);
  const pointer = useCanvasPointer({ canvasRef, canvasAreaRef, store, interaction, moveableActive });

  const updateImageSrc = useCallback(
    ({ id, src }: { id: string; src: string }) => store.setProps(id, { src }),
    [store],
  );
  const imageUpload = useImageUpload({ updateImageSrc });
  const image = { ...imageUpload, updateImageSrc };
  const actions = useElementActions(store, imageUpload);
  const slideActions = useSlideActions(store);
  useEditorShortcuts({
    store, interaction, actions,
    imageUrlDialogId: imageUpload.showImageUrlDialog,
    closeImageUrlDialog: imageUpload.closeImageUrlDialog,
  });

  const elementsBySlide = useMemo(() => groupBy(allElements, (el) => el.slideId), [allElements]);
  const peersBySlide = useMemo(() => groupBy(peers, (peer) => peer.slideId), [peers]);

  const selected = elements.filter((el) => selectedIds.has(el.id));
  const selectedEl = selectedIds.size === 1 ? selected[0] : undefined;
  const questionKey = selectedEl && isQuestion(selectedEl) ? sourceIdOf(selectedEl) : null;
  const questionSteps = useMemo(() => questionStepsOf(allElements, questionKey), [allElements, questionKey]);
  useRegisterEnterEdit(store, selectedEl?.type === "heading" || selectedEl?.type === "text" ? selectedEl.id : null);

  const editorActions = useEditorActionsValue({
    store, elementActions: actions, image, previewProps: setLivePropsPreview, showSlides,
  });
  const hasInteractiveElement = hasInteractive(elements);
  const imageUrlTarget = image.showImageUrlDialog;
  const editorCtxState = useMemo(() => ({
    activeSlideId, uploadingImageId: image.uploadingImageId, hasInteractiveElement,
  }), [activeSlideId, image.uploadingImageId, hasInteractiveElement]);

  return (
    <div className="relative h-full overflow-hidden bg-canvas">
      {view === "flow" && (
        <div className="absolute inset-0">
          <FlowView
            slides={slides}
            elementsBySlide={elementsBySlide}
            activeSlideId={activeSlideId}
            theme={theme}
            onOpen={(id) => { store.setActiveSlide(id); showSlides(); }}
          />
        </div>
      )}

      <EditorCanvas
        canvasAreaRef={canvasAreaRef}
        canvasRef={canvasRef}
        hidden={view === "flow"}
        leftPanelOpen={leftPanel !== null}
        panOffset={panOffset}
        effectiveScale={effectiveScale}
        pointer={pointer}
        moveableActive={moveableActive}
        onCursorMove={broadcastCursor}
        onCursorLeave={clearCursor}
        peers={peers}
        joinCode={presentation?.joinCode}
        actions={actions}
        image={image}
        elementNodes={elementNodes}
        registerElementRef={registerElementRef}
        liveRotation={liveRotation}
        onLiveRotation={setLiveRotation}
        livePropsPreview={livePropsPreview}
        setActiveEditor={setActiveEditorInstance}
      >
        <input ref={image.fileInputRef} type="file" accept="image/*" className="hidden" onChange={image.handleFileInputChange} />
        {imageUrlTarget && (
          <ImageUrlDialog
            value={image.imageUrlInput}
            onChange={image.setImageUrlInput}
            onSubmit={() => image.handleImageUrlSubmit(imageUrlTarget)}
            onClose={image.closeImageUrlDialog}
          />
        )}
        {slideActions.newSlideMenuOpen && (
          <NewSlideMenu
            onPickLayout={slideActions.addSlideWithLayout}
            onAddQuestion={slideActions.addQuestionSlide}
            onClose={slideActions.closeNewSlideMenu}
          />
        )}
        {slideActions.changingLayout && (
          <NewSlideMenu
            mode="change"
            onPickLayout={slideActions.applyLayout}
            onAddQuestion={() => {}}
            onClose={slideActions.cancelLayoutChange}
          />
        )}
      </EditorCanvas>

      <EditorTitleIsland presentationId={pid} status={status} view={view} onViewChange={setView} />
      <EditorActionsIsland presentationId={pid} peers={peers} />

      {view === "slides" && (
        <>
          <EditorActionsProvider value={editorActions}>
            <EditorStateProvider value={editorCtxState}>
              <ContextBar
                className="absolute left-1/2 top-3 z-40 -translate-x-1/2"
                theme={theme}
                slide={activeSlide}
                slideNumber={slides.findIndex((sl) => sl.id === activeSlideId) + 1}
                selected={selected}
                editor={activeEditor}
                questionSteps={questionSteps}
                uploadingImageId={image.uploadingImageId}
                designOpen={leftPanel === "design"}
                onOpenDesign={toggleDesignPanel}
                onSetSlideBg={(id, bg) => store.setSlideBg(id, bg)}
                onUpdateProps={(id, patch) => store.setProps(id, patch)}
                onPersistContent={actions.persistContent}
                onToggleQuestionStep={(key, stage, on) => store.setQuestionStep(key, stage, on)}
                onDuplicate={actions.duplicateElement}
                onReorder={(id, action) => store.reorderElement(id, action)}
                onDelete={actions.deleteElements}
                onUploadImage={image.triggerImageUpload}
                onImageFromLink={image.openImageUrlDialog}
              />
              <LeftRail active={leftPanel} onChange={setLeftPanel} className="absolute left-3 top-1/2 z-40 -translate-y-1/2" />
              {(leftPanel === "text" || leftPanel === "elements" || leftPanel === "media") && (
                <InsertPanel key={leftPanel} panel={leftPanel} onClose={closeLeftPanel} className={SIDE_PANEL_CLASS} />
              )}
              {leftPanel === "design" && (
                <DesignPanel theme={theme} onUpdate={(t) => store.setTheme(t)} onClose={closeLeftPanel} className={SIDE_PANEL_CLASS} />
              )}
            </EditorStateProvider>
          </EditorActionsProvider>

          <SlideDock
            elementsBySlide={elementsBySlide}
            peersBySlide={peersBySlide}
            onChangeLayout={slideActions.startLayoutChange}
            onOpenNewSlideMenu={slideActions.openNewSlideMenu}
          />

          <ZoomControls zoom={userZoom} setZoom={setUserZoom} onReset={resetZoom} />
        </>
      )}
    </div>
  );
}
