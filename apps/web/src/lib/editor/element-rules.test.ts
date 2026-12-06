import { describe, expect, it } from "vitest";
import {
  cleanContentHtml, hasInteractive, isInteractiveType, planInsert, planPaste, slideHasInteractive, toSnapshot,
} from "@/lib/editor/element-rules";

const box = { x: 10, y: 20, width: 30, height: 40, props: null };

describe("interactive checks", () => {
  it("treats questions, leaderboards and QR codes as interactive", () => {
    expect(isInteractiveType("quiz")).toBe(true);
    expect(isInteractiveType("qrcode")).toBe(true);
    expect(isInteractiveType("text")).toBe(false);
  });

  it("looks only at the given slide", () => {
    const elements = [{ type: "quiz" as const, slideId: "a" }, { type: "text" as const, slideId: "b" }];
    expect(slideHasInteractive(elements, "a")).toBe(true);
    expect(slideHasInteractive(elements, "b")).toBe(false);
    expect(hasInteractive(elements)).toBe(true);
  });
});

describe("planPaste", () => {
  it("offsets copies and clamps them inside the slide", () => {
    const [copy] = planPaste([{ ...box, type: "text", x: 94, y: 1 }], false);
    expect(copy).toMatchObject({ x: 95, y: 4, width: 30, height: 40, props: undefined });
  });

  it("keeps at most one interactive element per slide", () => {
    const source = [
      { ...box, type: "quiz" as const },
      { ...box, type: "wordcloud" as const },
      { ...box, type: "text" as const },
    ];
    expect(planPaste(source, false).map((input) => input.type)).toEqual(["quiz", "text"]);
    expect(planPaste(source, true).map((input) => input.type)).toEqual(["text"]);
  });
});

describe("planInsert", () => {
  const defaults = { x: 80, y: 8, width: 30, height: 20, content: "<p>Hi</p>" };

  it("fits the element inside the slide and seeds its content", () => {
    expect(planInsert({ type: "text", defaults, slideAlreadyInteractive: false })).toEqual({
      type: "text", x: 70, y: 8, width: 30, height: 20, props: { content: "<p>Hi</p>" },
    });
  });

  it("applies size and prop overrides", () => {
    const input = planInsert({
      type: "shape",
      defaults: { x: 0, y: 0, width: 10, height: 10 },
      overrides: { width: 50, props: { color: "accent" } },
      slideAlreadyInteractive: false,
    });
    expect(input).toMatchObject({ width: 50, height: 10, props: { color: "accent" } });
  });

  it("leaves props out when there are none", () => {
    const input = planInsert({ type: "shape", defaults: { x: 0, y: 0, width: 10, height: 10 }, slideAlreadyInteractive: false });
    expect(input?.props).toBeUndefined();
  });

  it("refuses a second interactive element", () => {
    expect(planInsert({ type: "quiz", defaults, slideAlreadyInteractive: true })).toBeNull();
    expect(planInsert({ type: "text", defaults, slideAlreadyInteractive: true })).not.toBeNull();
  });
});

describe("toSnapshot", () => {
  it("copies props so later edits do not leak into the clipboard", () => {
    const props = { content: "a" };
    const snap = toSnapshot({ ...box, type: "text", props });
    props.content = "b";
    expect(snap.props).toEqual({ content: "a" });
  });
});

describe("cleanContentHtml", () => {
  it("drops trailing empty paragraphs", () => {
    expect(cleanContentHtml("<p>Hi</p><p></p><p><br></p> ")).toBe("<p>Hi</p>");
  });

  it("keeps content that is only empty paragraphs", () => {
    expect(cleanContentHtml("<p></p>")).toBe("<p></p>");
  });
});
