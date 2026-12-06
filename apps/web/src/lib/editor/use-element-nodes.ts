import { useCallback, useState } from "react";

export function useElementNodes() {
  const [elementNodes, setElementNodes] = useState<ReadonlyMap<string, HTMLElement>>(new Map());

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

  return { elementNodes, registerElementRef };
}
