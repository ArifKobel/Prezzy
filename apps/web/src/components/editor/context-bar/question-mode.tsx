import type { ElementPatch } from "@Prezzy/editor-doc";
import { cn } from "@Prezzy/ui/lib/utils";
import { CheckIcon } from "lucide-react";
import { useResponses } from "@/lib/api/interact";
import { sourceIdOf, timerOf } from "@/lib/question";
import { Divider, Label, ModeTitle, chipClass } from "./bar-primitives";
import { ChoiceMenu } from "./choice-menu";
import { answersLabel, quizAnswerLabel, timerLabel, votesLabel } from "./mode";
import { DeleteItem, MoreMenu } from "./more-menu";
import { ColorPopover } from "./swatch-picker";
import { accentSwatches } from "./swatches";
import type { ThemedModeProps } from "./types";

const TIMER_CHOICES = [0, 10, 20, 30, 45, 60, 90];
const RESPONSE_LIMITS = [1, 2, 3, 5];
const QUESTION_KINDS = ["poll", "quiz"] as const;

function StepToggle({ label, on, onToggle }: { label: string; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={cn(
        chipClass(on),
        !on && "font-normal text-fg-muted line-through decoration-fg-muted/50 hover:text-fg-subtle",
      )}
      title={on ? `Skip the ${label.toLowerCase()} slide` : `Add a ${label.toLowerCase()} slide`}
    >
      {on && <CheckIcon className="size-3.5" />}
      {label}
    </button>
  );
}

export function QuestionMode({ el, props, theme }: ThemedModeProps) {
  const { onUpdateProps, onToggleQuestionStep, questionSteps } = props;
  const key = sourceIdOf(el);
  const isCloud = el.type === "wordcloud";
  const options = el.props?.options ?? [];
  const correct = el.props?.correctOption;
  const isQuiz = !isCloud && correct != null;
  const timer = timerOf(el);
  const timeScoring = el.props?.timeScoring ?? true;
  const maxResponses = el.props?.maxResponses ?? 1;
  const { data: responses } = useResponses(key);
  const votes = responses?.length ?? 0;
  const accent = el.props?.accentColor;
  const change = (patch: ElementPatch) => onUpdateProps(el.id, patch);

  return (
    <>
      {isCloud ? (
        <ModeTitle>Word cloud</ModeTitle>
      ) : (
        <div className="flex shrink-0 rounded-[7px] bg-recessed p-0.5">
          {QUESTION_KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              aria-pressed={isQuiz === (kind === "quiz")}
              onClick={() => change({ correctOption: kind === "quiz" ? (correct ?? 0) : null })}
              className={cn(
                "h-[26px] rounded-[5px] px-2.5 text-xs text-fg-subtle transition-colors hover:text-fg-strong",
                isQuiz === (kind === "quiz") && "bg-surface font-medium text-fg-strong shadow-xs",
              )}
            >
              {kind === "poll" ? "Poll" : "Quiz"}
            </button>
          ))}
        </div>
      )}
      <Divider />
      {isQuiz && options.length > 0 && (
        <ChoiceMenu
          label="Answer"
          value={String(correct)}
          valueLabel={quizAnswerLabel(options, correct ?? 0)}
          options={options.map((_, i) => ({ value: String(i), label: quizAnswerLabel(options, i) }))}
          onChange={(value) => change({ correctOption: Number(value) })}
        />
      )}
      <ChoiceMenu
        label="Results"
        value={String(timer)}
        valueLabel={timerLabel(timer)}
        options={TIMER_CHOICES.map((seconds) => ({ value: String(seconds), label: timerLabel(seconds) }))}
        onChange={(value) => change({ timerSeconds: Number(value) })}
      />
      {isQuiz && (
        <button
          type="button"
          aria-pressed={timeScoring}
          title="Faster right answers score more points"
          onClick={() => change({ timeScoring: !timeScoring })}
          className={chipClass()}
        >
          <span className="font-normal text-fg-muted">Speed bonus</span>
          {timeScoring ? "On" : "Off"}
        </button>
      )}
      {isCloud && (
        <ChoiceMenu
          label="Per person"
          title="Answers per person"
          value={String(maxResponses)}
          valueLabel={answersLabel(maxResponses)}
          options={RESPONSE_LIMITS.map((n) => ({ value: String(n), label: answersLabel(n) }))}
          onChange={(value) => change({ maxResponses: Number(value) })}
        />
      )}
      <Divider />
      <Label>Steps</Label>
      {!isCloud && (
        <StepToggle
          label="Question"
          on={questionSteps.question}
          onToggle={() => onToggleQuestionStep(key, "question", !questionSteps.question)}
        />
      )}
      <StepToggle
        label="Results"
        on={questionSteps.results}
        onToggle={() => onToggleQuestionStep(key, "results", !questionSteps.results)}
      />
      <Divider />
      <ColorPopover
        label="Accent color"
        className="px-[7px]"
        swatches={accentSwatches(theme)}
        current={accent}
        shown={accent || theme.accent}
        onPick={(value) => change({ accentColor: value })}
      />
      <Label className="pr-1.5 tabular-nums">{votesLabel(votes)}</Label>
      <MoreMenu>
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}
