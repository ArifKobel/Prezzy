import type { ResolvedSlideTheme, SlideElement } from "@Prezzy/shared";
import type { ElementPatch } from "@Prezzy/editor-doc";
import { cn } from "@Prezzy/ui/lib/utils";
import { CheckIcon, PlusIcon, XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { WordCloud } from "@/components/elements/word-cloud-element";
import { stageOf, tally, timerOf } from "@/lib/question";
import { QUIZ_OPTION_LABELS, resolveElementStyle } from "@/lib/quiz-constants";

const SAMPLE_VOTES = [14, 31, 9, 6, 4, 2];
const MAX_OPTIONS = 6;

export interface QuestionEditing {
  onChange: (patch: ElementPatch) => void;
}

function useRemaining(seconds: number, openedAt: number | null | undefined): number | null {
  const [now, setNow] = useState(() => Date.now());
  const active = seconds > 0 && !!openedAt;
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [active]);
  if (!active || !openedAt) return null;
  return Math.max(0, seconds - (now - openedAt) / 1000);
}

function useJoinHost(): string {
  const [host, setHost] = useState("");
  useEffect(() => setHost(window.location.host), []);
  return host;
}

const stop = (e: React.SyntheticEvent) => e.stopPropagation();

const stopKeys = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  e.stopPropagation();
  if (e.key === "Escape" || (e.key === "Enter" && e.currentTarget.tagName === "TEXTAREA")) {
    e.preventDefault();
    e.currentTarget.blur();
  }
};

export function QuestionElement({
  el,
  theme,
  responses,
  showPlaceholder,
  joinCode,
  openedAt,
  editing,
}: {
  el: SlideElement;
  theme?: ResolvedSlideTheme | null;
  responses?: Array<{ value: string }>;
  showPlaceholder?: boolean;
  joinCode?: string | null;
  openedAt?: number | null;
  editing?: QuestionEditing;
}) {
  const style = resolveElementStyle(el.props, theme);
  const stage = stageOf(el);
  const timer = timerOf(el);
  const remaining = useRemaining(stage === "voting" ? timer : 0, openedAt);
  const host = useJoinHost();
  const isCloud = el.type === "wordcloud";
  const title = (isCloud ? el.props?.prompt : el.props?.question) ?? "";
  const answerCount = responses?.length ?? 0;

  return (
    <div
      className="flex h-full w-full flex-col overflow-hidden px-[5%] py-[4%]"
      style={
        {
          backgroundColor: style.backgroundColor,
          color: style.textColor ?? "var(--slide-text)",
          borderRadius: "var(--slide-radius)",
          "--q-accent": style.accentColor ?? "var(--slide-accent)",
        } as React.CSSProperties
      }
    >
      {stage === "voting" && (
        <p className="mb-[1.4em] text-[0.9em] [color:var(--slide-muted)]">
          {joinCode ? (
            <>
              Join at <span className="font-semibold [color:var(--slide-text)]">{host || "prezzy"}/interact</span> with
              code <span className="font-semibold tracking-wide [color:var(--slide-text)]">{joinCode}</span>
            </>
          ) : (
            "Your audience answers on their phones"
          )}
        </p>
      )}

      {editing ? (
        <textarea
          value={title}
          rows={1}
          autoFocus
          onFocus={(e) => e.currentTarget.select()}
          placeholder={isCloud ? "Ask for a word" : "Ask a question"}
          onChange={(e) => editing.onChange(isCloud ? { prompt: e.target.value } : { question: e.target.value })}
          onPointerDown={stop}
          onKeyDown={stopKeys}
          className="field-sizing-content w-full resize-none bg-transparent text-[2.2em] leading-tight font-semibold tracking-tight outline-none [font-family:var(--slide-font-heading)] [color:var(--slide-heading)] placeholder:opacity-40"
        />
      ) : (
        <h2 className="text-[2.2em] leading-tight font-semibold tracking-tight text-balance [font-family:var(--slide-font-heading)] [color:var(--slide-heading)]">
          {title || <span className="opacity-40">{isCloud ? "Ask for a word" : "Ask a question"}</span>}
        </h2>
      )}

      <div className="mt-[1.6em] flex min-h-0 flex-1 flex-col">
        {isCloud ? (
          stage === "question" ? null : (
            <WordCloud
              responses={responses}
              showPlaceholder={showPlaceholder && stage === "results"}
              accentColor={style.accentColor}
              emptyLabel={stage === "voting" ? "Answers appear here" : "No answers yet"}
            />
          )
        ) : (
          <OptionList
            el={el}
            stage={stage}
            responses={responses}
            showPlaceholder={showPlaceholder}
            editing={editing}
          />
        )}
      </div>

      {stage === "voting" && (
        <div className="mt-[1.2em] flex flex-col gap-[0.6em]">
          <div className="flex items-baseline justify-between text-[0.9em] [color:var(--slide-muted)]">
            <span>
              <span className="font-semibold tabular-nums [color:var(--slide-text)]">{answerCount}</span>{" "}
              {answerCount === 1 ? "answer" : "answers"}
            </span>
            {timer > 0 && (
              <span className="tabular-nums">
                <span className="font-semibold [color:var(--slide-text)]">{Math.ceil(remaining ?? timer)}</span> s
              </span>
            )}
          </div>
          {timer > 0 && (
            <div className="h-[0.3em] overflow-hidden rounded-full bg-current/10">
              <div
                className="h-full rounded-full bg-[var(--q-accent)] transition-[width] duration-200 ease-linear"
                style={{ width: `${((remaining ?? timer) / timer) * 100}%` }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function OptionList({
  el,
  stage,
  responses,
  showPlaceholder,
  editing,
}: {
  el: SlideElement;
  stage: ReturnType<typeof stageOf>;
  responses?: Array<{ value: string }>;
  showPlaceholder?: boolean;
  editing?: QuestionEditing;
}) {
  const options = el.props?.options ?? [];
  const correct = el.props?.correctOption;
  const isResults = stage === "results";
  const real = tally(options, responses);
  const useSample = isResults && showPlaceholder && real.every((n) => n === 0);
  const counts = useSample ? options.map((_, i) => SAMPLE_VOTES[i % SAMPLE_VOTES.length] ?? 0) : real;
  const total = counts.reduce((sum, n) => sum + n, 0);

  function rename(index: number, value: string) {
    editing?.onChange({ options: options.map((opt, i) => (i === index ? value : opt)) });
  }

  function remove(index: number) {
    const next = options.filter((_, i) => i !== index);
    let nextCorrect: number | null | undefined = correct;
    if (correct != null) {
      if (correct === index) nextCorrect = 0;
      else if (correct > index) nextCorrect = correct - 1;
    }
    editing?.onChange({ options: next, ...(correct != null ? { correctOption: nextCorrect } : {}) });
  }

  function add() {
    editing?.onChange({ options: [...options, `Option ${QUIZ_OPTION_LABELS[options.length] ?? options.length + 1}`] });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center gap-[0.55em]">
      {options.map((option, index) => {
        const isCorrect = correct === index;
        const share = total > 0 ? (counts[index] ?? 0) / total : 0;
        const revealCorrect = isResults && correct != null;
        return (
          <div
            key={index}
            className={cn(
              "relative flex items-center gap-[0.8em] overflow-hidden rounded-[var(--slide-radius)] px-[0.9em] py-[0.6em] text-[1.15em]",
              "bg-current/[0.06]",
              revealCorrect && !isCorrect && "opacity-55",
            )}
          >
            {isResults && (
              <div
                className={cn(
                  "absolute inset-y-0 left-0 transition-[width] duration-700 ease-out",
                  revealCorrect && isCorrect ? "bg-[var(--q-accent)] opacity-35" : "bg-current opacity-[0.12]",
                )}
                style={{ width: `${share * 100}%` }}
              />
            )}
            <span
              className={cn(
                "relative w-[1.1em] shrink-0 text-[0.85em] font-semibold [color:var(--slide-muted)]",
                editing && correct != null && "cursor-pointer",
              )}
              onPointerDown={editing ? stop : undefined}
              onClick={editing && correct != null ? () => editing.onChange({ correctOption: index }) : undefined}
              title={editing && correct != null ? "Mark as the right answer" : undefined}
            >
              {QUIZ_OPTION_LABELS[index]}
            </span>
            {editing ? (
              <input
                value={option}
                onChange={(e) => rename(index, e.target.value)}
                onPointerDown={stop}
                onKeyDown={stopKeys}
                placeholder={`Option ${QUIZ_OPTION_LABELS[index]}`}
                className="relative min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:opacity-40"
              />
            ) : (
              <span className="relative min-w-0 flex-1 truncate font-medium">{option}</span>
            )}
            {correct === index && (isResults || editing) && (
              <CheckIcon className="relative size-[1em] shrink-0" strokeWidth={2.5} />
            )}
            {isResults && (
              <span className="relative shrink-0 text-[0.9em] font-semibold tabular-nums">
                {Math.round(share * 100)}%
                <span className="ml-[0.5em] font-normal [color:var(--slide-muted)]">{counts[index] ?? 0}</span>
              </span>
            )}
            {editing && options.length > 2 && (
              <button
                type="button"
                onPointerDown={stop}
                onClick={() => remove(index)}
                aria-label={`Remove option ${QUIZ_OPTION_LABELS[index]}`}
                className="relative grid size-[1.4em] shrink-0 place-items-center rounded-full opacity-50 hover:bg-current/10 hover:opacity-100"
              >
                <XIcon className="size-[0.8em]" />
              </button>
            )}
          </div>
        );
      })}
      {editing && options.length < MAX_OPTIONS && (
        <button
          type="button"
          onPointerDown={stop}
          onClick={add}
          className="flex items-center gap-[0.5em] self-start rounded-[var(--slide-radius)] px-[0.9em] py-[0.4em] text-[0.95em] opacity-60 hover:bg-current/[0.06] hover:opacity-100"
        >
          <PlusIcon className="size-[0.95em]" />
          Add option
        </button>
      )}
    </div>
  );
}
