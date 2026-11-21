import type { SlideElement } from "@Prezzy/shared";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@Prezzy/ui/components/select";
import type { ElementPatch } from "@Prezzy/editor-doc";
import { cn } from "@Prezzy/ui/lib/utils";
import { CheckIcon } from "lucide-react";
import { useResponses } from "@/lib/api/interact";
import { sourceIdOf, timerOf } from "@/lib/question";
import { QUIZ_OPTION_LABELS } from "@/lib/quiz-constants";

const TIMER_CHOICES = [0, 10, 20, 30, 45, 60, 90];

const timerLabel = (seconds: number) => (seconds === 0 ? "On click" : `After ${seconds} s`);

function Divider() {
  return <span className="h-5 w-px shrink-0 bg-hairline" />;
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="whitespace-nowrap text-2xs text-fg-muted">{label}</span>
      {children}
    </div>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex rounded-md bg-recessed p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            "h-6 rounded-[5px] px-2 text-xs text-fg-subtle transition-colors hover:text-fg-strong",
            value === option.value && "bg-surface font-medium text-fg-strong shadow-xs",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function StepToggle({ label, on, onToggle }: { label: string; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={cn(
        "flex h-6 items-center gap-1 rounded-md px-2 text-xs transition-colors",
        on ? "bg-tint font-medium text-fg-strong" : "text-fg-muted line-through decoration-fg-muted/50 hover:text-fg-subtle",
      )}
      title={on ? `Skip the ${label.toLowerCase()} slide` : `Add a ${label.toLowerCase()} slide`}
    >
      {on && <CheckIcon className="size-3" />}
      {label}
    </button>
  );
}

export interface QuestionSteps {
  question: boolean;
  results: boolean;
}

export function QuestionSettingsBar({
  el,
  steps,
  onChange,
  onToggleStep,
}: {
  el: SlideElement;
  steps: QuestionSteps;
  onChange: (patch: ElementPatch) => void;
  onToggleStep: (stage: "question" | "results", enabled: boolean) => void;
}) {
  const isCloud = el.type === "wordcloud";
  const options = el.props?.options ?? [];
  const correct = el.props?.correctOption;
  const isQuiz = !isCloud && correct != null;
  const timer = timerOf(el);
  const { data: responses } = useResponses(sourceIdOf(el));
  const votes = responses?.length ?? 0;

  return (
    <div className="flex h-10 items-center gap-3 rounded-lg bg-surface px-2.5 text-sm shadow-md ring-1 ring-hairline">
      {isCloud ? (
        <span className="px-1 text-xs font-medium text-fg-strong">Word cloud</span>
      ) : (
        <Segmented
          value={isQuiz ? "quiz" : "poll"}
          options={[
            { value: "poll", label: "Poll" },
            { value: "quiz", label: "Quiz" },
          ]}
          onChange={(kind) => onChange({ correctOption: kind === "quiz" ? 0 : null })}
        />
      )}

      {isQuiz && (
        <>
          <Divider />
          <Group label="Answer">
            <Select
              value={String(correct)}
              items={options.map((option, i) => ({ value: String(i), label: `${QUIZ_OPTION_LABELS[i]}  ${option}` }))}
              onValueChange={(value) => onChange({ correctOption: Number(value) })}
            >
              <SelectTrigger className="h-7 max-w-36 px-2 text-xs" />
              <SelectContent>
                {options.map((option, i) => (
                  <SelectItem key={option + String(i)} value={String(i)} className="h-8 text-xs">
                    {`${QUIZ_OPTION_LABELS[i]}  ${option}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Group>
        </>
      )}

      <Divider />
      <Group label="Results">
        <Select
          value={String(timer)}
          items={TIMER_CHOICES.map((seconds) => ({ value: String(seconds), label: timerLabel(seconds) }))}
          onValueChange={(value) => onChange({ timerSeconds: Number(value) })}
        >
          <SelectTrigger className="h-7 w-28 px-2 text-xs" />
          <SelectContent>
            {TIMER_CHOICES.map((seconds) => (
              <SelectItem key={seconds} value={String(seconds)} className="h-8 text-xs">
                {timerLabel(seconds)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Group>

      <Divider />
      <Group label="Steps">
        <div className="flex items-center gap-0.5">
          {!isCloud && (
            <StepToggle label="Question" on={steps.question} onToggle={() => onToggleStep("question", !steps.question)} />
          )}
          <StepToggle label="Results" on={steps.results} onToggle={() => onToggleStep("results", !steps.results)} />
        </div>
      </Group>

      <Divider />
      <span className="whitespace-nowrap pr-1 text-xs text-fg-subtle tabular-nums">
        {votes} {votes === 1 ? "vote" : "votes"}
      </span>
    </div>
  );
}
