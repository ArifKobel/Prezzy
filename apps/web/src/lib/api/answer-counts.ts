import type { SlideElement } from "@Prezzy/shared";
import { useQueries } from "@tanstack/react-query";
import { useMemo } from "react";
import type { ElementResponses } from "@/components/slide-canvas";
import { usePresentationElements } from "@/lib/api/elements";
import { responsesQueryOptions } from "@/lib/api/interact";
import { type AnswerSource, answerSourceOf } from "@/lib/question";

export function useAnswerCounts(
  presentationId: string,
  slides: Array<{ id: string }> | undefined,
  elements: SlideElement[] | undefined,
) {
  const counters = useMemo(() => (elements ?? []).filter((el) => el.type === "responses"), [elements]);
  const { data: deckElements } = usePresentationElements(counters.length > 0 ? presentationId : null);

  const answerSources = useMemo(() => {
    const deck = deckElements ?? elements ?? [];
    return Object.fromEntries(
      counters.map((el) => [el.id, answerSourceOf(el, slides ?? [], deck)]),
    ) as Record<string, AnswerSource | null>;
  }, [counters, slides, deckElements, elements]);

  const keys = useMemo(
    () => [...new Set(Object.values(answerSources).flatMap((source) => (source ? [source.key] : [])))],
    [answerSources],
  );

  const responses = useQueries({
    queries: keys.map((key) => responsesQueryOptions(key)),
    combine: (results) => {
      const map: ElementResponses = {};
      results.forEach((result, index) => {
        const key = keys[index];
        if (key && result.data) map[key] = result.data;
      });
      return map;
    },
  });

  return { answerSources, responses };
}
