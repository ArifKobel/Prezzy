import { useMemo } from "react";
import type { EditorActions } from "@/lib/editor/editor-context";
import type { EditorStore } from "@/lib/editor/store";
import type { ElementActions } from "@/lib/editor/use-element-actions";
import type { LivePropsPreview } from "@/lib/editor/use-live-overrides";

export function useEditorActionsValue({
  store,
  elementActions,
  image,
  previewProps,
  showSlides,
}: {
  store: EditorStore;
  elementActions: ElementActions;
  image: {
    updateImageSrc: EditorActions["updateImageSrc"];
    triggerImageUpload: EditorActions["triggerImageUpload"];
    openImageUrlDialog: EditorActions["showImageUrlDialog"];
    handleImageUpload: EditorActions["handleImageUpload"];
  };
  previewProps: (preview: LivePropsPreview | null) => void;
  showSlides: () => void;
}): EditorActions {
  const { updateImageSrc, triggerImageUpload, openImageUrlDialog, handleImageUpload } = image;
  const { addElement, insertElement, insertImage } = elementActions;

  return useMemo(() => ({
    updatePosition: ({ id, x, y }) => store.moveElements([{ id, x, y }]),
    updateGeometry: ({ id, x, y, width, height }) => store.setGeometry(id, { x, y, width, height }),
    updateProps: ({ id, props }) => store.setProps(id, props),
    previewProps,
    updateImageSrc,
    removeElement: ({ id }) => store.removeElements([id]),
    deleteElement: (id) => store.removeElements([id]),
    triggerImageUpload,
    showImageUrlDialog: openImageUrlDialog,
    handleImageUpload,
    addElement,
    insertElement: (type, overrides) => { insertElement(type, overrides); },
    insertImage,
    addQuestion: (kind) => { showSlides(); store.addQuestion(kind); },
    deselect: () => store.clearSelection(),
  }), [
    store, previewProps, updateImageSrc, triggerImageUpload, openImageUrlDialog, handleImageUpload,
    addElement, insertElement, insertImage, showSlides,
  ]);
}
