import {
  type ElementProps,
  type ElementType,
  type PresentationTheme,
  type QuestionStage,
  QUESTION_TYPES,
  SHARED_QUESTION_KEYS,
} from "@Prezzy/shared";
import * as Y from "yjs";
import { LOCAL_ORIGIN, type YElement, elementsOf, metaOf, orderedSlideEntries, slidesOf } from "./doc";

export type ReorderAction = "front" | "forward" | "backward" | "back";

export interface NewElement {
  slideId: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  props?: ElementProps;
  zIndex?: number;
}

export type SlideElementInput = Omit<NewElement, "slideId">;

const newId = () => crypto.randomUUID();

function edit<T>(doc: Y.Doc, fn: () => T): T {
  let result!: T;
  Y.transact(doc, () => {
    result = fn();
  }, LOCAL_ORIGIN);
  return result;
}

function renumberSlides(doc: Y.Doc): void {
  orderedSlideEntries(doc).forEach(([, slide], index) => {
    if (slide.get("order") !== index) slide.set("order", index);
  });
}

function elementEntries(doc: Y.Doc, slideId: string): Array<[string, YElement]> {
  return [...elementsOf(doc).entries()]
    .filter(([, element]) => element.get("slideId") === slideId)
    .sort(
      (a, b) =>
        ((a[1].get("zIndex") as number) ?? 0) - ((b[1].get("zIndex") as number) ?? 0) ||
        ((a[1].get("createdAt") as number) ?? 0) - ((b[1].get("createdAt") as number) ?? 0),
    );
}

function renumberElements(doc: Y.Doc, slideId: string): Array<[string, YElement]> {
  const entries = elementEntries(doc, slideId);
  entries.forEach(([, element], index) => {
    if (element.get("zIndex") !== index) element.set("zIndex", index);
  });
  return entries;
}

function createElement(input: NewElement, zIndex: number, createdAt: number): [string, YElement] {
  const id = newId();
  const element = new Y.Map<unknown>();
  element.set("slideId", input.slideId);
  element.set("type", input.type);
  element.set("x", input.x);
  element.set("y", input.y);
  element.set("width", input.width);
  element.set("height", input.height);
  element.set("zIndex", zIndex);
  element.set("createdAt", createdAt);
  const props = new Y.Map<unknown>();
  for (const [key, value] of Object.entries(input.props ?? {})) {
    if (value !== undefined) props.set(key, value);
  }
  element.set("props", props);
  return [id, element];
}

function insertSlide(doc: Y.Doc, afterSlideId: string | undefined, createdAt: number): string {
  const entries = orderedSlideEntries(doc);
  const at = afterSlideId ? entries.findIndex(([id]) => id === afterSlideId) : entries.length - 1;
  const id = newId();
  const slide = new Y.Map<unknown>();
  slide.set("order", at + 0.5);
  slide.set("title", `Slide ${entries.length + 1}`);
  slide.set("createdAt", createdAt);
  slidesOf(doc).set(id, slide);
  renumberSlides(doc);
  return id;
}

export function addSlide(doc: Y.Doc, afterSlideId?: string, createdAt = Date.now()): string {
  return edit(doc, () => insertSlide(doc, afterSlideId, createdAt));
}

export function addSlideWithElements(
  doc: Y.Doc,
  inputs: SlideElementInput[],
  afterSlideId?: string,
  createdAt = Date.now(),
  title?: string,
): { slideId: string; elementIds: string[] } {
  return edit(doc, () => {
    const slideId = insertSlide(doc, afterSlideId, createdAt);
    if (title !== undefined) slidesOf(doc).get(slideId)?.set("title", title);
    const elementIds = inputs.map((input, index) => {
      const [id, element] = createElement({ ...input, slideId }, index, createdAt + index + 1);
      elementsOf(doc).set(id, element);
      return id;
    });
    return { slideId, elementIds };
  });
}

export function removeSlide(doc: Y.Doc, slideId: string): void {
  edit(doc, () => {
    for (const [id] of elementEntries(doc, slideId)) {
      promoteMirror(doc, id);
      elementsOf(doc).delete(id);
    }
    slidesOf(doc).delete(slideId);
    renumberSlides(doc);
  });
}

function cloneSlideElements(
  doc: Y.Doc,
  fromSlideId: string,
  toSlideId: string,
  createdAt: number,
  ids: Map<string, string> = new Map(),
): void {
  elementEntries(doc, fromSlideId).forEach(([elementId, element], index) => {
    const clone = new Y.Map<unknown>();
    for (const [key, value] of element.entries()) {
      if (key !== "props") clone.set(key, value instanceof Y.Map ? value.clone() : value);
    }
    clone.set("slideId", toSlideId);
    clone.set("zIndex", index);
    clone.set("createdAt", createdAt + index);
    const props = new Y.Map<unknown>();
    const isQuestion = isQuestionType(element.get("type"));
    const source = element.get("props") as Y.Map<unknown> | undefined;
    for (const [key, value] of source?.entries() ?? []) {
      if (isQuestion && key === "inheritsFrom") continue;
      if (isQuestion && key === "sourceId") props.set(key, ids.get(value as string) ?? value);
      else props.set(key, value instanceof Y.AbstractType ? value.clone() : value);
    }
    clone.set("props", props);
    elementsOf(doc).set(ids.get(elementId) ?? newId(), clone);
  });
}

function duplicateQuestionGroup(doc: Y.Doc, slideId: string, key: string, createdAt: number): string | null {
  if (!elementsOf(doc).has(key)) return null;
  const groupSlides = questionGroupSlides(doc, key);
  const lastSlide = slidesOf(doc).get(groupSlides.at(-1) ?? "");
  if (!lastSlide) return null;
  const ids = new Map([[key, newId()]]);
  const lastOrder = (lastSlide.get("order") as number) ?? 0;
  let copyOfRequested = "";
  groupSlides.forEach((groupSlideId, index) => {
    const original = slidesOf(doc).get(groupSlideId);
    const id = newId();
    const copy = new Y.Map<unknown>();
    copy.set("order", lastOrder + (index + 1) / (groupSlides.length + 1));
    copy.set("title", (original?.get("title") as string | null) ?? null);
    copy.set("bg", (original?.get("bg") as string | null) ?? null);
    copy.set("createdAt", createdAt + index);
    slidesOf(doc).set(id, copy);
    cloneSlideElements(doc, groupSlideId, id, createdAt + index * 100, ids);
    if (groupSlideId === slideId) copyOfRequested = id;
  });
  renumberSlides(doc);
  return copyOfRequested;
}

export function duplicateSlide(doc: Y.Doc, slideId: string, createdAt = Date.now()): string {
  return edit(doc, () => {
    const source = slidesOf(doc).get(slideId);
    if (!source) throw new Error("slide not found");
    const key = questionKeyOfSlide(doc, slideId);
    const groupCopy = key ? duplicateQuestionGroup(doc, slideId, key, createdAt) : null;
    if (groupCopy) return groupCopy;

    const id = newId();
    const copy = new Y.Map<unknown>();
    copy.set("order", ((source.get("order") as number) ?? 0) + 0.5);
    const title = source.get("title") as string | null;
    copy.set("title", title ? `${title} (copy)` : null);
    copy.set("createdAt", createdAt);
    slidesOf(doc).set(id, copy);
    cloneSlideElements(doc, slideId, id, createdAt);
    renumberSlides(doc);
    return id;
  });
}

export function reorderSlides(doc: Y.Doc, slideIds: string[]): void {
  edit(doc, () => {
    slideIds.forEach((id, index) => {
      slidesOf(doc).get(id)?.set("order", index);
    });
    renumberSlides(doc);
  });
}

export function setSlideTitle(doc: Y.Doc, slideId: string, title: string): void {
  edit(doc, () => {
    slidesOf(doc).get(slideId)?.set("title", title);
  });
}

export function setSlideBg(doc: Y.Doc, slideId: string, bg: string | null): void {
  edit(doc, () => {
    slidesOf(doc).get(slideId)?.set("bg", bg);
  });
}

export function addElement(doc: Y.Doc, input: NewElement, createdAt = Date.now()): string {
  return edit(doc, () => {
    const siblings = elementEntries(doc, input.slideId);
    const at = Math.max(0, Math.min(input.zIndex ?? siblings.length, siblings.length));
    const [id, element] = createElement(input, at, createdAt);
    elementsOf(doc).set(id, element);
    const ordered = siblings.map(([siblingId]) => siblingId);
    ordered.splice(at, 0, id);
    ordered.forEach((elementId, index) => {
      elementsOf(doc).get(elementId)?.set("zIndex", index);
    });
    return id;
  });
}

export function replaceSlideElements(
  doc: Y.Doc,
  slideId: string,
  inputs: SlideElementInput[],
  createdAt = Date.now(),
): string[] {
  return edit(doc, () => {
    for (const [id] of elementEntries(doc, slideId)) elementsOf(doc).delete(id);
    return inputs.map((input, index) => {
      const [id, element] = createElement({ ...input, slideId }, index, createdAt + index);
      elementsOf(doc).set(id, element);
      return id;
    });
  });
}

export function removeElements(doc: Y.Doc, ids: string[]): void {
  edit(doc, () => {
    const slideIds = new Set<string>();
    for (const id of ids) {
      const element = elementsOf(doc).get(id);
      if (!element) continue;
      slideIds.add(element.get("slideId") as string);
      promoteMirror(doc, id);
      elementsOf(doc).delete(id);
    }
    for (const slideId of slideIds) renumberElements(doc, slideId);
  });
}

export function moveElements(doc: Y.Doc, moves: Array<{ id: string; x: number; y: number }>): void {
  edit(doc, () => {
    for (const move of moves) {
      const element = elementsOf(doc).get(move.id);
      if (!element) continue;
      element.set("x", move.x);
      element.set("y", move.y);
    }
  });
}

export function setGeometry(
  doc: Y.Doc,
  id: string,
  geometry: { x: number; y: number; width: number; height: number },
): void {
  edit(doc, () => {
    const element = elementsOf(doc).get(id);
    if (!element) return;
    element.set("x", geometry.x);
    element.set("y", geometry.y);
    element.set("width", geometry.width);
    element.set("height", geometry.height);
  });
}

function applyPatch(element: YElement, patch: Record<string, unknown>): void {
  const props = element.get("props") as Y.Map<unknown>;
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    if (value === null) props.delete(key);
    else props.set(key, value);
  }
}

const isQuestionType = (type: unknown): boolean =>
  (QUESTION_TYPES as readonly unknown[]).includes(type);

export function questionKeyOf(element: YElement, id: string): string {
  const props = element.get("props") as Y.Map<unknown> | undefined;
  return (props?.get("sourceId") as string | undefined) ?? id;
}

export function questionMembers(doc: Y.Doc, key: string): Array<[string, YElement]> {
  return [...elementsOf(doc).entries()].filter(
    ([id, element]) => isQuestionType(element.get("type")) && questionKeyOf(element, id) === key,
  );
}

function promoteMirror(doc: Y.Doc, sourceId: string): void {
  const source = elementsOf(doc).get(sourceId);
  if (!source || !isQuestionType(source.get("type"))) return;
  if (questionKeyOf(source, sourceId) !== sourceId) return;
  const mirrors = questionMembers(doc, sourceId).filter(([id]) => id !== sourceId);
  const first = mirrors[0];
  if (!first) return;
  const [heirId, heir] = first;
  const inherited = ((source.get("props") as Y.Map<unknown>).get("inheritsFrom") as string[] | undefined) ?? [];
  applyPatch(heir, { sourceId: null, stage: null, inheritsFrom: [...inherited, sourceId] });
  for (const [, mirror] of mirrors.slice(1)) applyPatch(mirror, { sourceId: heirId });
}

function questionKeyOfSlide(doc: Y.Doc, slideId: string): string | null {
  const found = elementEntries(doc, slideId).find(([, element]) => isQuestionType(element.get("type")));
  return found ? questionKeyOf(found[1], found[0]) : null;
}

function questionGroupSlides(doc: Y.Doc, key: string): string[] {
  const memberSlides = new Set(questionMembers(doc, key).map(([, element]) => element.get("slideId") as string));
  return orderedSlideEntries(doc)
    .map(([id]) => id)
    .filter((id) => memberSlides.has(id));
}

export function removeQuestion(doc: Y.Doc, slideId: string): string[] {
  const key = questionKeyOfSlide(doc, slideId);
  if (!key) return [];
  const slideIds = [...new Set(questionMembers(doc, key).map(([, element]) => element.get("slideId") as string))];
  if (slideIds.length >= slidesOf(doc).size) return [];
  edit(doc, () => {
    for (const id of slideIds) {
      for (const [elementId] of elementEntries(doc, id)) elementsOf(doc).delete(elementId);
      slidesOf(doc).delete(id);
    }
    renumberSlides(doc);
  });
  return slideIds;
}

export function questionGroupEnd(doc: Y.Doc, slideId: string): string {
  const key = questionKeyOfSlide(doc, slideId);
  if (!key) return slideId;
  return questionGroupSlides(doc, key).at(-1) ?? slideId;
}

export type ElementPatch = { [K in keyof ElementProps]?: ElementProps[K] | null };

export function setProps(doc: Y.Doc, id: string, patch: ElementPatch): void {
  edit(doc, () => {
    const element = elementsOf(doc).get(id);
    if (!element) return;
    const entries = Object.entries(patch);
    const shared = entries.filter(([key]) => (SHARED_QUESTION_KEYS as readonly string[]).includes(key));
    if (shared.length > 0 && isQuestionType(element.get("type"))) {
      const sharedPatch = Object.fromEntries(shared);
      for (const [memberId, member] of questionMembers(doc, questionKeyOf(element, id))) {
        if (memberId !== id) applyPatch(member, sharedPatch);
      }
    }
    applyPatch(element, Object.fromEntries(entries));
  });
}

export type QuestionKind = "poll" | "quiz" | "wordcloud";

const QUESTION_GEOMETRY = { x: 8, y: 10, width: 84, height: 80 };

const QUESTION_PRESETS: Record<QuestionKind, { type: ElementType; props: ElementProps; stages: QuestionStage[] }> = {
  poll: {
    type: "quiz",
    props: { question: "What should we talk about next?", options: ["Option A", "Option B", "Option C"], timerSeconds: 0 },
    stages: ["question", "voting", "results"],
  },
  quiz: {
    type: "quiz",
    props: {
      question: "Your question here",
      options: ["Answer A", "Answer B", "Answer C"],
      correctOption: 0,
      timerSeconds: 20,
      timeScoring: true,
    },
    stages: ["question", "voting", "results"],
  },
  wordcloud: {
    type: "wordcloud",
    props: { prompt: "Describe it in one word", maxResponses: 1, timerSeconds: 0 },
    stages: ["voting", "results"],
  },
};

const STAGE_TITLES: Record<QuestionStage, string> = {
  question: "Question",
  voting: "Voting",
  results: "Results",
};

export function addQuestion(
  doc: Y.Doc,
  kind: QuestionKind,
  afterSlideId?: string,
  createdAt = Date.now(),
  overrides: ElementProps = {},
): { slideIds: string[]; sourceId: string } {
  return edit(doc, () => {
    const preset = QUESTION_PRESETS[kind];
    const shared = { ...preset.props, ...overrides };
    const slideIds: string[] = [];
    let previous = afterSlideId;
    for (const stage of preset.stages) {
      previous = insertSlide(doc, previous, createdAt + slideIds.length);
      slidesOf(doc).get(previous)?.set("title", STAGE_TITLES[stage]);
      slideIds.push(previous);
    }
    const votingSlideId = slideIds[preset.stages.indexOf("voting")];
    if (!votingSlideId) throw new Error("question preset has no voting stage");
    const [sourceId, source] = createElement(
      { slideId: votingSlideId, type: preset.type, ...QUESTION_GEOMETRY, props: shared },
      0,
      createdAt,
    );
    elementsOf(doc).set(sourceId, source);
    preset.stages.forEach((stage, index) => {
      const slideId = slideIds[index];
      if (stage === "voting" || !slideId) return;
      const [mirrorId, mirror] = createElement(
        {
          slideId,
          type: preset.type,
          ...QUESTION_GEOMETRY,
          props: { ...shared, sourceId, stage },
        },
        0,
        createdAt + index + 1,
      );
      elementsOf(doc).set(mirrorId, mirror);
    });
    return { slideIds, sourceId };
  });
}

export function setQuestionStep(
  doc: Y.Doc,
  questionKey: string,
  stage: Exclude<QuestionStage, "voting">,
  enabled: boolean,
  createdAt = Date.now(),
): string | null {
  return edit(doc, () => {
    const members = questionMembers(doc, questionKey);
    const source = members.find(([id]) => id === questionKey)?.[1];
    if (!source) return null;
    const existing = members.find(([, el]) => (el.get("props") as Y.Map<unknown>).get("stage") === stage);
    if (!enabled) {
      if (!existing) return null;
      const slideId = existing[1].get("slideId") as string;
      for (const [id] of elementEntries(doc, slideId)) elementsOf(doc).delete(id);
      slidesOf(doc).delete(slideId);
      renumberSlides(doc);
      return slideId;
    }
    if (existing) return existing[1].get("slideId") as string;
    const sourceSlide = slidesOf(doc).get(source.get("slideId") as string);
    if (!sourceSlide) return null;
    const order = (sourceSlide.get("order") as number) + (stage === "question" ? -0.5 : 0.5);
    const slideId = newId();
    const slide = new Y.Map<unknown>();
    slide.set("order", order);
    slide.set("title", STAGE_TITLES[stage]);
    slide.set("createdAt", createdAt);
    slidesOf(doc).set(slideId, slide);
    renumberSlides(doc);
    const sourceProps = (source.get("props") as Y.Map<unknown>).toJSON() as ElementProps;
    const shared = Object.fromEntries(
      Object.entries(sourceProps).filter(([key]) => (SHARED_QUESTION_KEYS as readonly string[]).includes(key)),
    );
    const [mirrorId, mirror] = createElement(
      {
        slideId,
        type: source.get("type") as ElementType,
        x: source.get("x") as number,
        y: source.get("y") as number,
        width: source.get("width") as number,
        height: source.get("height") as number,
        props: { ...shared, sourceId: questionKey, stage },
      },
      0,
      createdAt,
    );
    elementsOf(doc).set(mirrorId, mirror);
    return slideId;
  });
}

export function reorderElement(doc: Y.Doc, id: string, action: ReorderAction): void {
  edit(doc, () => {
    const element = elementsOf(doc).get(id);
    if (!element) return;
    const slideId = element.get("slideId") as string;
    const entries = renumberElements(doc, slideId);
    const index = entries.findIndex(([entryId]) => entryId === id);
    if (index === -1) return;

    const target =
      action === "front"
        ? entries.length - 1
        : action === "back"
          ? 0
          : action === "forward"
            ? Math.min(index + 1, entries.length - 1)
            : Math.max(index - 1, 0);
    if (target === index) return;

    const reordered = entries.map(([entryId]) => entryId);
    reordered.splice(index, 1);
    reordered.splice(target, 0, id);
    reordered.forEach((entryId, position) => {
      elementsOf(doc).get(entryId)?.set("zIndex", position);
    });
  });
}

export function setTitle(doc: Y.Doc, title: string): void {
  edit(doc, () => {
    metaOf(doc).set("title", title);
  });
}

export type ThemePatch = { [K in keyof PresentationTheme]?: PresentationTheme[K] | null };

export function setTheme(doc: Y.Doc, patch: ThemePatch): void {
  edit(doc, () => {
    const meta = metaOf(doc);
    let theme = meta.get("theme") as Y.Map<unknown> | null;
    if (!theme) {
      theme = new Y.Map<unknown>();
      meta.set("theme", theme);
    }
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) continue;
      if (value === null) theme.delete(key);
      else theme.set(key, value);
    }
  });
}
