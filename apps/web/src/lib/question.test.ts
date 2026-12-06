import { describe, expect, it } from "vitest";
import { answerSourceOf, buildRail, deckQuestions, questionStepsOf } from "@/lib/question";

describe("buildRail", () => {
  it("gives every piece of a split group its own id", () => {
    const slides = [{ id: "a" }, { id: "x" }, { id: "b" }];
    const elements = new Map([
      ["a", [{ id: "src", type: "quiz" as const, props: null }]],
      ["b", [{ id: "m", type: "quiz" as const, props: { sourceId: "src", stage: "results" as const } }]],
    ]);
    const items = buildRail(slides, elements);
    const groups = items.filter((item) => item.kind === "group");
    expect(groups).toHaveLength(2);
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
    expect(groups.every((item) => item.kind === "group" && item.key === "src")).toBe(true);
  });
});

describe("answer sources", () => {
  const slides = [{ id: "s1" }, { id: "s2" }, { id: "s3" }, { id: "s4" }];
  const elements = [
    { id: "q1", slideId: "s1", type: "quiz" as const, props: { question: "Best fruit?" } },
    { id: "m1", slideId: "s2", type: "quiz" as const, props: { sourceId: "q1", stage: "results" as const } },
    { id: "c1", slideId: "s3", type: "wordcloud" as const, props: { prompt: "" } },
  ];
  const counter = (slideId: string, sourceId?: string) => ({
    id: `r-${slideId}`,
    slideId,
    type: "responses" as const,
    props: sourceId ? { sourceId } : null,
  });

  it("lists every question group once in deck order", () => {
    expect(deckQuestions(slides, elements)).toEqual([
      { key: "q1", cloud: false, label: "Best fruit?" },
      { key: "c1", cloud: true, label: "Untitled word cloud" },
    ]);
  });

  it("follows the nearest question at or before its slide", () => {
    expect(answerSourceOf(counter("s2"), slides, elements)).toEqual({ key: "q1", cloud: false });
    expect(answerSourceOf(counter("s4"), slides, elements)).toEqual({ key: "c1", cloud: true });
    expect(answerSourceOf(counter("s1"), slides.slice(0, 1), [])).toBeNull();
  });

  it("prefers the chosen question and survives a promoted source", () => {
    expect(answerSourceOf(counter("s4", "q1"), slides, elements)).toEqual({ key: "q1", cloud: false });
    const promoted = [
      { id: "m1", slideId: "s2", type: "quiz" as const, props: { inheritsFrom: ["q1"] } },
    ];
    expect(answerSourceOf(counter("s4", "q1"), slides, promoted)).toEqual({ key: "m1", cloud: false });
  });
});

describe("questionStepsOf", () => {
  const elements = [
    { id: "src", type: "quiz" as const, props: null },
    { id: "q", type: "quiz" as const, props: { sourceId: "src", stage: "question" as const } },
    { id: "r", type: "quiz" as const, props: { sourceId: "other", stage: "results" as const } },
  ];

  it("reports which extra steps exist for a question", () => {
    expect(questionStepsOf(elements, "src")).toEqual({ question: true, results: false });
    expect(questionStepsOf(elements, "other")).toEqual({ question: false, results: true });
  });

  it("reports no steps without a selected question", () => {
    expect(questionStepsOf(elements, null)).toEqual({ question: false, results: false });
  });
});
