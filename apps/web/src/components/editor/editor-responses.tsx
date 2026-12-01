import type { SlideElement } from "@Prezzy/shared";
import { useMemo } from "react";
import { ResponsesElement } from "@/components/elements/responses-element";
import { useResponses } from "@/lib/api/interact";
import { useEditorState } from "@/lib/editor/use-editor";
import { answerSourceOf } from "@/lib/question";

export function EditorResponsesElement({ el }: { el: SlideElement }) {
  const slides = useEditorState((state) => state.slides);
  const elements = useEditorState((state) => state.elements);
  const source = useMemo(() => answerSourceOf(el, slides, elements), [el, slides, elements]);
  const { data: responses } = useResponses(source?.key ?? null);

  return <ResponsesElement count={responses?.length ?? 0} cloud={source?.cloud} />;
}
