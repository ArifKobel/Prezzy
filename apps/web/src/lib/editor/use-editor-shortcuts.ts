import { useEffect } from "react";
import type { createInteraction } from "@/lib/editor/interaction";
import { adjacentSlideId, arrowNudge, isTextEntryTarget } from "@/lib/editor/keyboard";
import type { EditorStore } from "@/lib/editor/store";
import { applyToContentHtml } from "@/lib/editor/tiptap";
import type { ElementActions } from "@/lib/editor/use-element-actions";

const FORMAT_KEYS = new Set(["b", "i", "u"]);

function useHistoryShortcuts(store: EditorStore) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (isTextEntryTarget(e.target)) return;
      const mod = e.metaKey || e.ctrlKey;
      if (!mod || e.key !== "z") return;
      e.preventDefault();
      if (e.shiftKey) store.redo();
      else store.undo();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [store]);
}

export function useEditorShortcuts({
  store,
  interaction,
  actions,
  imageUrlDialogId,
  closeImageUrlDialog,
}: {
  store: EditorStore;
  interaction: ReturnType<typeof createInteraction>;
  actions: ElementActions;
  imageUrlDialogId: string | null;
  closeImageUrlDialog: () => void;
}) {
  useHistoryShortcuts(store);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (isTextEntryTarget(e.target)) return;
      const state = store.getState();
      if (state.interaction.kind === "text") return;
      const mod = e.metaKey || e.ctrlKey;
      const slideElements = state.elements.filter((el) => el.slideId === state.activeSlideId);
      const selected = slideElements.filter((el) => state.selectedIds.has(el.id));

      if ((e.key === "Delete" || e.key === "Backspace") && selected.length > 0) {
        actions.deleteElements(state.selectedIds);
        return;
      }
      if (e.key === "Escape") {
        if (imageUrlDialogId) closeImageUrlDialog();
        else interaction.escape();
        return;
      }
      if (mod && e.key === "a") {
        e.preventDefault();
        store.selectMany(slideElements.map((el) => el.id));
        return;
      }
      if (mod && FORMAT_KEYS.has(e.key)) {
        const textEls = selected.filter((el) => el.type === "heading" || el.type === "text");
        if (textEls.length > 0) {
          e.preventDefault();
          for (const el of textEls) {
            const html = applyToContentHtml(el.props?.content ?? "", (ed) => {
              if (e.key === "b") ed.chain().toggleBold().run();
              else if (e.key === "i") ed.chain().toggleItalic().run();
              else ed.chain().toggleUnderline().run();
            });
            actions.persistContent(el.id, html);
          }
          return;
        }
      }
      if (mod && e.key === "d" && selected.length > 0) {
        e.preventDefault();
        actions.pasteElements(selected);
        return;
      }
      if (mod && (e.key === "c" || e.key === "x") && selected.length > 0) {
        e.preventDefault();
        actions.copyElements(selected);
        if (e.key === "x") actions.deleteElements(state.selectedIds);
        return;
      }
      if (mod && e.key === "v" && actions.hasClipboard()) {
        e.preventDefault();
        actions.pasteClipboard();
        return;
      }
      if (!mod && e.key.startsWith("Arrow") && selected.length > 0) {
        e.preventDefault();
        const nudge = arrowNudge(e.key, e.shiftKey);
        if (!nudge) return;
        store.moveElements(selected.map((el) => ({ id: el.id, x: el.x + nudge.dx, y: el.y + nudge.dy })));
        return;
      }
      if (!mod && (e.key === "[" || e.key === "]") && selected.length === 1) {
        store.reorderElement(selected[0].id, e.key === "]" ? "forward" : "backward");
        return;
      }
      if (e.key === "PageDown" || e.key === "PageUp") {
        e.preventDefault();
        const next = adjacentSlideId(state.slides, state.activeSlideId, e.key === "PageDown" ? 1 : -1);
        if (next) store.setActiveSlide(next);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [store, interaction, actions, imageUrlDialogId, closeImageUrlDialog]);
}
