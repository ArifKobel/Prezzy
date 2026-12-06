import { useEffect } from "react";
import { setEnterEditForSelection } from "@/lib/editor/editor-state";
import type { EditorStore } from "@/lib/editor/store";

export function useRegisterEnterEdit(store: EditorStore, textElementId: string | null) {
  useEffect(() => {
    setEnterEditForSelection(textElementId ? () => store.startEditing(textElementId) : null);
  }, [textElementId, store]);
}
