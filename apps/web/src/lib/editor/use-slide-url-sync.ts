import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import type { EditorStore } from "@/lib/editor/store";

export function useSlideUrlSync({
  store,
  presentationId,
  slideParam,
  activeSlideId,
}: {
  store: EditorStore;
  presentationId: string;
  slideParam: string | undefined;
  activeSlideId: string | null;
}) {
  const navigate = useNavigate();

  useEffect(() => {
    if (slideParam) store.setActiveSlide(slideParam);
  }, [store, slideParam]);

  useEffect(() => {
    if (!activeSlideId) return;
    navigate({
      to: "/editor/$presentationId",
      params: { presentationId },
      search: { slide: activeSlideId },
      replace: true,
    });
  }, [activeSlideId, navigate, presentationId]);
}
