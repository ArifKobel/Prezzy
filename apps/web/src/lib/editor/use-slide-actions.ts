import type { QuestionKind } from "@Prezzy/editor-doc";
import { useCallback, useState } from "react";
import { planLayoutChange, slotToInput } from "@/lib/editor/layout-plan";
import type { EditorStore } from "@/lib/editor/store";
import { SLIDE_LAYOUTS } from "@/lib/slide-layouts";

const findLayout = (layoutId: string) => SLIDE_LAYOUTS.find((layout) => layout.id === layoutId);

export function useSlideActions(store: EditorStore) {
  const [newSlideMenuOpen, setNewSlideMenuOpen] = useState(false);
  const [layoutTarget, setLayoutTarget] = useState<string | null>(null);

  const openNewSlideMenu = useCallback(() => setNewSlideMenuOpen(true), []);
  const closeNewSlideMenu = useCallback(() => setNewSlideMenuOpen(false), []);

  const addSlideWithLayout = useCallback((layoutId: string) => {
    const layout = findLayout(layoutId);
    if (!layout) return;
    setNewSlideMenuOpen(false);
    store.addSlide();
    for (const slot of layout.slots) store.addElement(slotToInput(slot));
    store.clearSelection();
  }, [store]);

  const addQuestionSlide = useCallback((kind: QuestionKind) => {
    setNewSlideMenuOpen(false);
    store.addQuestion(kind);
  }, [store]);

  const startLayoutChange = useCallback((slideId: string) => {
    store.setActiveSlide(slideId);
    setLayoutTarget(slideId);
  }, [store]);

  const cancelLayoutChange = useCallback(() => setLayoutTarget(null), []);

  const applyLayout = useCallback((layoutId: string) => {
    const layout = findLayout(layoutId);
    setLayoutTarget(null);
    if (!layout || !layoutTarget) return;
    for (const step of planLayoutChange(store.getState().elements, layoutTarget, layout.slots)) {
      if (step.kind === "move") store.setGeometry(step.id, step.geo);
      else store.addElement(step.input);
    }
    store.clearSelection();
  }, [store, layoutTarget]);

  return {
    newSlideMenuOpen,
    openNewSlideMenu,
    closeNewSlideMenu,
    addSlideWithLayout,
    addQuestionSlide,
    changingLayout: layoutTarget !== null,
    startLayoutChange,
    cancelLayoutChange,
    applyLayout,
  };
}
