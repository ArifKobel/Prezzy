import type { SlideElement } from "@Prezzy/shared";

import { SlideStrip } from "@/components/editor/slide-strip";
import { useEditorState, useEditorStore } from "@/lib/editor/use-editor";
import type { PresencePeer } from "@/lib/editor/use-presence";

export function SlideDock({
  elementsBySlide,
  peersBySlide,
  onChangeLayout,
  onOpenNewSlideMenu,
}: {
  elementsBySlide: Map<string, SlideElement[]>;
  peersBySlide: Map<string, PresencePeer[]>;
  onChangeLayout: (slideId: string) => void;
  onOpenNewSlideMenu: () => void;
}) {
  const store = useEditorStore();
  const slides = useEditorState((state) => state.slides);
  const activeSlideId = useEditorState((state) => state.activeSlideId);
  const theme = useEditorState((state) => state.theme);

  return (
    <div className="absolute bottom-3 left-1/2 z-40 -translate-x-1/2">
      <SlideStrip
        slides={slides}
        activeSlideId={activeSlideId}
        elementsBySlide={elementsBySlide}
        peersBySlide={peersBySlide}
        onSwitchSlide={(id) => store.setActiveSlide(id)}
        onAddSlide={(afterSlideId) => store.addSlide(afterSlideId)}
        onDuplicateSlide={(id) => store.duplicateSlide(id)}
        onDeleteQuestion={(id) => store.removeQuestion(id)}
        onChangeLayout={onChangeLayout}
        onDeleteSlide={(id) => store.removeSlide(id)}
        onReorderSlides={(ids) => store.reorderSlides(ids)}
        onPickLayout={onOpenNewSlideMenu}
        theme={theme}
      />
    </div>
  );
}
