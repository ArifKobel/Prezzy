import { useCallback, useEffect, useState } from "react";
import type { LeftPanel } from "@/components/editor/left-rail";

export type EditorView = "slides" | "flow";

export function useEditorView() {
  const [view, setView] = useState<EditorView>("slides");
  const [leftPanel, setLeftPanel] = useState<LeftPanel>(null);

  const showSlides = useCallback(() => setView("slides"), []);
  const closeLeftPanel = useCallback(() => setLeftPanel(null), []);
  const toggleDesignPanel = useCallback(() => setLeftPanel((panel) => (panel === "design" ? null : "design")), []);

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

  return { view, setView, showSlides, leftPanel, setLeftPanel, closeLeftPanel, toggleDesignPanel };
}
