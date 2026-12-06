import type { QuestionStage, SlideElement } from "@Prezzy/shared";

type ElementLike = Pick<SlideElement, "id" | "type" | "props">;

export const isQuestion = (el: Pick<SlideElement, "type">): boolean =>
  el.type === "quiz" || el.type === "wordcloud";

export const sourceIdOf = (el: ElementLike): string => el.props?.sourceId ?? el.id;

export const stageOf = (el: ElementLike): QuestionStage =>
  el.props?.sourceId ? (el.props.stage ?? "results") : "voting";

export const timerOf = (el: ElementLike): number => Math.max(0, el.props?.timerSeconds ?? 0);

export function tally(options: string[], responses: Array<{ value: string }> | undefined): number[] {
  const counts = options.map(() => 0);
  for (const response of responses ?? []) {
    const index = options.indexOf(response.value);
    if (index >= 0) counts[index] = (counts[index] ?? 0) + 1;
  }
  return counts;
}

export const STAGE_LABEL: Record<QuestionStage, string> = {
  question: "Question",
  voting: "Voting",
  results: "Results",
};

export const QUESTION_KIND_LABEL = (el: ElementLike): string => {
  if (el.type === "wordcloud") return "Word cloud";
  return el.props?.correctOption != null ? "Quiz" : "Poll";
};

export interface RailSlide<S> {
  slide: S;
  index: number;
  stage: QuestionStage | null;
}

export type RailItem<S> =
  | { kind: "slide"; id: string; entry: RailSlide<S> }
  | { kind: "group"; id: string; key: string; question: ElementLike; entries: RailSlide<S>[] };

export function buildRail<S extends { id: string }>(
  slides: S[],
  elementsBySlide: Map<string, ElementLike[]>,
): RailItem<S>[] {
  const items: RailItem<S>[] = [];
  slides.forEach((slide, index) => {
    const question = (elementsBySlide.get(slide.id) ?? []).find(isQuestion);
    const entry: RailSlide<S> = { slide, index, stage: question ? stageOf(question) : null };
    if (!question) {
      items.push({ kind: "slide", id: slide.id, entry });
      return;
    }
    const key = sourceIdOf(question);
    const last = items[items.length - 1];
    if (last?.kind === "group" && last.key === key) {
      last.entries.push(entry);
      if (entry.stage === "voting") last.question = question;
      return;
    }
    items.push({ kind: "group", id: `group:${key}:${slide.id}`, key, question, entries: [entry] });
  });
  return items;
}

export function edgeLabel(from: QuestionStage | null, question: ElementLike): string {
  if (from === "voting") {
    const timer = timerOf(question);
    return timer > 0 ? `After ${timer} s` : "Click";
  }
  return "Click";
}

type DeckElement = ElementLike & Pick<SlideElement, "slideId">;

export interface AnswerSource {
  key: string;
  cloud: boolean;
}

export interface DeckQuestion extends AnswerSource {
  label: string;
}

export function deckQuestions(slides: Array<{ id: string }>, elements: DeckElement[]): DeckQuestion[] {
  const questions = elements.filter(isQuestion);
  const seen = new Set<string>();
  const result: DeckQuestion[] = [];
  for (const slide of slides) {
    const found = questions.find((el) => el.slideId === slide.id);
    if (!found) continue;
    const key = sourceIdOf(found);
    if (seen.has(key)) continue;
    seen.add(key);
    const source = questions.find((el) => el.id === key) ?? found;
    const cloud = source.type === "wordcloud";
    const text = ((cloud ? source.props?.prompt : source.props?.question) ?? "").trim();
    result.push({ key, cloud, label: text || (cloud ? "Untitled word cloud" : "Untitled question") });
  }
  return result;
}

export function answerSourceOf(
  el: DeckElement,
  slides: Array<{ id: string }>,
  elements: DeckElement[],
): AnswerSource | null {
  const questions = elements.filter(isQuestion);
  const wanted = el.props?.sourceId;
  if (wanted) {
    const match =
      questions.find((q) => sourceIdOf(q) === wanted) ??
      questions.find((q) => q.props?.inheritsFrom?.includes(wanted));
    if (match) return { key: sourceIdOf(match), cloud: match.type === "wordcloud" };
  }
  const index = slides.findIndex((slide) => slide.id === el.slideId);
  for (let i = index; i >= 0; i--) {
    const slideId = slides[i]?.id;
    const found = questions.find((q) => q.slideId === slideId);
    if (found) return { key: sourceIdOf(found), cloud: found.type === "wordcloud" };
  }
  return null;
}

export interface QuestionStepState {
  question: boolean;
  results: boolean;
}

export function questionStepsOf(elements: readonly ElementLike[], key: string | null): QuestionStepState {
  const stages = new Set(
    elements.filter((el) => isQuestion(el) && el.props?.sourceId === key).map((el) => el.props?.stage),
  );
  return { question: stages.has("question"), results: stages.has("results") };
}
