import type { ElementType, SlideElement } from "@Prezzy/shared";
import { useCallback, useMemo } from "react";
import {
  type ElementSnapshot, type InsertOverrides, cleanContentHtml, planInsert, planPaste, slideHasInteractive, toSnapshot,
} from "@/lib/editor/element-rules";
import type { EditorStore } from "@/lib/editor/store";
import { ELEMENT_DEFAULTS } from "@/lib/editor/tiptap";

let clipboard: ElementSnapshot[] = [];

export function useElementActions(
  store: EditorStore,
  image: {
    triggerImageUpload: (id: string) => void;
    openImageUrlDialog: (id: string, currentSrc?: string) => void;
  },
) {
  const { triggerImageUpload, openImageUrlDialog } = image;

  const deleteElements = useCallback((ids: Iterable<string>) => {
    store.removeElements([...ids]);
  }, [store]);

  const persistContent = useCallback((id: string, html: string) => {
    const cleaned = cleanContentHtml(html);
    const previous = store.getState().elements.find((el) => el.id === id)?.props?.content ?? "";
    if (previous === cleaned) return;
    store.setProps(id, { content: cleaned });
  }, [store]);

  const pasteElements = useCallback((source: readonly ElementSnapshot[]) => {
    const state = store.getState();
    if (!state.activeSlideId) return;
    const created = planPaste(source, slideHasInteractive(state.elements, state.activeSlideId))
      .map((input) => store.addElement(input))
      .filter((id): id is string => Boolean(id));
    if (created.length > 0) store.selectMany(created);
  }, [store]);

  const insertElement = useCallback((type: ElementType, overrides?: InsertOverrides): string | null => {
    const state = store.getState();
    if (!state.activeSlideId) return null;
    const input = planInsert({
      type,
      defaults: ELEMENT_DEFAULTS[type],
      overrides,
      slideAlreadyInteractive: slideHasInteractive(state.elements, state.activeSlideId),
    });
    return input ? (store.addElement(input) ?? null) : null;
  }, [store]);

  const addElement = useCallback((type: ElementType) => {
    insertElement(type);
  }, [insertElement]);

  const insertImage = useCallback((source: "upload" | "url") => {
    const id = insertElement("image");
    if (!id) return;
    if (source === "upload") triggerImageUpload(id);
    else openImageUrlDialog(id);
  }, [insertElement, triggerImageUpload, openImageUrlDialog]);

  const duplicateElement = useCallback((el: SlideElement) => {
    pasteElements([el]);
  }, [pasteElements]);

  const fitHeight = useCallback((id: string, height: number) => {
    const el = store.getState().elements.find((item) => item.id === id);
    if (!el) return;
    store.silently(() => {
      store.setGeometry(id, { x: el.x, y: el.y, width: el.width, height });
      store.setProps(id, { heightFitted: true });
    });
  }, [store]);

  const copyElements = useCallback((elements: readonly SlideElement[]) => {
    clipboard = elements.map(toSnapshot);
  }, []);

  const hasClipboard = useCallback(() => clipboard.length > 0, []);

  const pasteClipboard = useCallback(() => {
    pasteElements(clipboard);
  }, [pasteElements]);

  return useMemo(() => ({
    deleteElements, persistContent, pasteElements, insertElement, addElement, insertImage,
    duplicateElement, fitHeight, copyElements, hasClipboard, pasteClipboard,
  }), [
    deleteElements, persistContent, pasteElements, insertElement, addElement, insertImage,
    duplicateElement, fitHeight, copyElements, hasClipboard, pasteClipboard,
  ]);
}

export type ElementActions = ReturnType<typeof useElementActions>;
