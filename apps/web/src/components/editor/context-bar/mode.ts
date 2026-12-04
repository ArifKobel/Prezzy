import type { SlideElement } from "@Prezzy/shared";
import { isQuestion } from "@/lib/question";
import { QUIZ_OPTION_LABELS } from "@/lib/quiz-constants";

export type BarMode =
  | "multi"
  | "slide"
  | "text"
  | "question"
  | "image"
  | "shape"
  | "qrcode"
  | "leaderboard"
  | "countdown"
  | "video"
  | "embed"
  | "responses"
  | "other";

export function resolveBarMode(selected: Array<Pick<SlideElement, "type">>): BarMode {
  if (selected.length > 1) return "multi";
  const el = selected[0];
  if (!el) return "slide";
  if (el.type === "heading" || el.type === "text") return "text";
  if (isQuestion(el)) return "question";
  switch (el.type) {
    case "image":
    case "shape":
    case "qrcode":
    case "leaderboard":
    case "countdown":
    case "video":
    case "embed":
    case "responses":
      return el.type;
    default:
      return "other";
  }
}

export const timerLabel = (seconds: number) => (seconds === 0 ? "On click" : `After ${seconds} s`);

export const answersLabel = (count: number) => (count === 1 ? "1 answer" : `${count} answers`);

export const votesLabel = (count: number) => `${count} ${count === 1 ? "vote" : "votes"}`;

export const quizAnswerLabel = (options: string[], index: number) =>
  `${QUIZ_OPTION_LABELS[index] ?? index + 1}  ${options[index] ?? ""}`.trim();
