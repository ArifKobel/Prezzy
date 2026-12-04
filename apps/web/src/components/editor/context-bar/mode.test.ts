import type { SlideElement } from "@Prezzy/shared";
import { describe, expect, it } from "vitest";
import { answersLabel, quizAnswerLabel, resolveBarMode, timerLabel, votesLabel } from "./mode";

const of = (...types: Array<SlideElement["type"]>) => types.map((type) => ({ type }));

describe("resolveBarMode", () => {
  it("shows the slide bar when nothing is selected", () => {
    expect(resolveBarMode([])).toBe("slide");
  });

  it("shows the multi bar for more than one element", () => {
    expect(resolveBarMode(of("text", "image"))).toBe("multi");
  });

  it.each([
    ["heading", "text"],
    ["text", "text"],
    ["quiz", "question"],
    ["wordcloud", "question"],
    ["image", "image"],
    ["shape", "shape"],
    ["qrcode", "qrcode"],
    ["leaderboard", "leaderboard"],
    ["countdown", "countdown"],
    ["video", "video"],
    ["embed", "embed"],
    ["responses", "responses"],
  ] as const)("maps a %s element to the %s bar", (type, mode) => {
    expect(resolveBarMode(of(type))).toBe(mode);
  });
});

describe("labels", () => {
  it("describes the results timer", () => {
    expect(timerLabel(0)).toBe("On click");
    expect(timerLabel(30)).toBe("After 30 s");
  });

  it("pluralizes answers and votes", () => {
    expect(answersLabel(1)).toBe("1 answer");
    expect(answersLabel(3)).toBe("3 answers");
    expect(votesLabel(1)).toBe("1 vote");
    expect(votesLabel(0)).toBe("0 votes");
  });

  it("prefixes a quiz answer with its option letter", () => {
    expect(quizAnswerLabel(["Paris", "Rome"], 1)).toBe("B  Rome");
    expect(quizAnswerLabel([], 0)).toBe("A");
  });
});
