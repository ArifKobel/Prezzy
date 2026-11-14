import { describe, expect, it } from "vitest";
import {
  addQuestion,
  addSlide,
  createDoc,
  removeElements,
  removeSlide,
  setProps,
  setQuestionStep,
  snapshot,
} from "./index";

function deck() {
  const doc = createDoc();
  const first = addSlide(doc, undefined, 1);
  return { doc, first };
}

describe("question groups", () => {
  it("creates question, voting and results slides that share one source element", () => {
    const { doc, first } = deck();
    const { slideIds, sourceId } = addQuestion(doc, "quiz", first, 10);
    const state = snapshot(doc);

    expect(state.slides.map((slide) => slide.title)).toEqual(["Slide 1", "Question", "Voting", "Results"]);
    const questionElements = state.elements.filter((el) => el.type === "quiz");
    expect(questionElements).toHaveLength(3);

    const source = questionElements.find((el) => el.id === sourceId);
    expect(source?.slideId).toBe(slideIds[1]);
    expect(source?.props?.sourceId).toBeUndefined();

    const mirrors = questionElements.filter((el) => el.id !== sourceId);
    expect(mirrors.map((el) => el.props?.stage).sort()).toEqual(["question", "results"]);
    expect(mirrors.every((el) => el.props?.sourceId === sourceId)).toBe(true);
  });

  it("creates a two step word cloud", () => {
    const { doc, first } = deck();
    const { slideIds } = addQuestion(doc, "wordcloud", first, 10);
    expect(slideIds).toHaveLength(2);
    expect(snapshot(doc).slides.map((slide) => slide.title)).toEqual(["Slide 1", "Voting", "Results"]);
  });

  it("keeps shared question fields in sync across the group", () => {
    const { doc, first } = deck();
    const { sourceId } = addQuestion(doc, "poll", first, 10);
    const mirror = snapshot(doc).elements.find((el) => el.props?.sourceId === sourceId);
    if (!mirror) throw new Error("mirror missing");

    setProps(doc, mirror.id, { options: ["Yes", "No"], backgroundColor: "#ffffff" });

    const elements = snapshot(doc).elements.filter((el) => el.type === "quiz");
    expect(elements.every((el) => el.props?.options?.join() === "Yes,No")).toBe(true);
    expect(elements.filter((el) => el.props?.backgroundColor === "#ffffff")).toHaveLength(1);
  });

  it("promotes a mirror when the source slide is removed", () => {
    const { doc, first } = deck();
    const { slideIds, sourceId } = addQuestion(doc, "quiz", first, 10);
    removeSlide(doc, slideIds[1] ?? "");

    const elements = snapshot(doc).elements.filter((el) => el.type === "quiz");
    expect(elements).toHaveLength(2);
    const sources = elements.filter((el) => !el.props?.sourceId);
    const [heir] = sources;
    expect(sources).toHaveLength(1);
    expect(heir?.props?.stage).toBeUndefined();
    expect(elements.every((el) => el.id === heir?.id || el.props?.sourceId === heir?.id)).toBe(true);
    expect(elements.some((el) => el.id === sourceId)).toBe(false);
  });

  it("promotes a mirror when the source element is deleted", () => {
    const { doc, first } = deck();
    const { sourceId } = addQuestion(doc, "poll", first, 10);
    removeElements(doc, [sourceId]);
    const elements = snapshot(doc).elements.filter((el) => el.type === "quiz");
    expect(elements.filter((el) => !el.props?.sourceId)).toHaveLength(1);
  });

  it("turns the question and results steps off and on again", () => {
    const { doc, first } = deck();
    const { sourceId } = addQuestion(doc, "quiz", first, 10);
    setQuestionStep(doc, sourceId, "question", false);
    setQuestionStep(doc, sourceId, "results", false);
    expect(snapshot(doc).slides.map((slide) => slide.title)).toEqual(["Slide 1", "Voting"]);

    setQuestionStep(doc, sourceId, "results", true);
    setQuestionStep(doc, sourceId, "question", true);
    const state = snapshot(doc);
    expect(state.slides.map((slide) => slide.title)).toEqual(["Slide 1", "Question", "Voting", "Results"]);
    const mirrors = state.elements.filter((el) => el.props?.sourceId === sourceId);
    expect(mirrors.map((el) => el.props?.stage).sort()).toEqual(["question", "results"]);
    expect(mirrors.every((el) => el.props?.question === "Your question here")).toBe(true);
  });
});
