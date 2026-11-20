import type { QuestionStage, SlideElement } from "@Prezzy/shared";
import { cn } from "@Prezzy/ui/lib/utils";
import { CheckIcon, XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useInteractSession } from "@/components/interact/session-context";
import { useResponses } from "@/lib/api/interact";
import { sourceIdOf, timerOf } from "@/lib/question";
import { QUIZ_OPTION_LABELS } from "@/lib/quiz-constants";

export function QuizInteraction({ element, stage }: { element: SlideElement; stage: QuestionStage }) {
  const { participantId, liveSince, submit } = useInteractSession();

  const question = element.props?.question || "Question";
  const options: string[] = element.props?.options ?? [];
  const correctOption: number | undefined = element.props?.correctOption;
  const timerSeconds = timerOf(element);
  const sourceId = sourceIdOf(element);

  const { data: responses } = useResponses(sourceId);
  const myResponse = responses?.find((r) => r.participantId === participantId);

  const [voted, setVoted] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (myResponse && !voted) setVoted(myResponse.value);
  }, [myResponse, voted]);

  const timed = stage === "voting" && timerSeconds > 0 && !!liveSince;
  useEffect(() => {
    if (!timed) return;
    const interval = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [timed]);

  const remaining = timed && liveSince ? Math.max(0, timerSeconds - (now - liveSince) / 1000) : null;
  const canAnswer = stage === "voting" && !voted && (remaining === null || remaining > 0);
  const isResults = stage === "results";
  const correctAnswer = correctOption != null ? options[correctOption] : undefined;
  const isCorrect = voted != null && voted === correctAnswer;
  const revealed = isResults && correctAnswer != null;

  async function handleVote(option: string) {
    if (!canAnswer || submitting) return;
    setSubmitting(option);
    setError(false);
    try {
      await submit(sourceId, option);
      setVoted(option);
    } catch {
      setError(true);
    } finally {
      setSubmitting(null);
    }
  }

  let status: string | null = null;
  if (revealed && voted) {
    status = isCorrect
      ? `Correct${myResponse?.score != null ? `, +${myResponse.score.toLocaleString()} points` : ""}.`
      : `Not quite. The answer was ${correctAnswer}.`;
  } else if (revealed) {
    status = `The answer was ${correctAnswer}.`;
  } else if (isResults && voted) {
    status = `You answered ${voted}.`;
  } else if (isResults) {
    status = "The results are on the screen.";
  } else if (voted) {
    status = "Answer sent. Waiting for the results.";
  } else if (remaining === 0) {
    status = "Time's up.";
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold text-balance text-fg-strong">{question}</h1>
        {remaining !== null && (
          <div className="flex items-center gap-3">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-tint">
              <div
                className="h-full rounded-full bg-fg-strong transition-[width] duration-200 ease-linear"
                style={{ width: `${(remaining / timerSeconds) * 100}%` }}
              />
            </div>
            <span className="w-6 text-right text-sm text-fg-subtle tabular-nums">{Math.ceil(remaining)}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        {options.map((opt, i) => {
          const chosen = voted === opt;
          const right = revealed && correctOption === i;
          const dim = (voted || revealed || !canAnswer) && !chosen && !right;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handleVote(opt)}
              disabled={!canAnswer || !!submitting}
              aria-pressed={chosen}
              className={cn(
                "flex min-h-14 w-full items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-left text-base text-fg-strong transition-[background-color,border-color,opacity,transform] active:scale-[0.99] disabled:active:scale-100",
                canAnswer && "hover:border-fg-muted/70",
                chosen && "border-fg-strong bg-tint",
                right && "border-fg-strong bg-fg-strong text-canvas",
                dim && "opacity-45",
                submitting === opt && "animate-pulse",
              )}
            >
              <span className={cn("w-4 text-sm text-fg-muted", right && "text-canvas/60")}>{QUIZ_OPTION_LABELS[i]}</span>
              <span className="flex-1 font-medium">{opt}</span>
              {right && <CheckIcon className="size-4" />}
              {revealed && chosen && !right && <XIcon className="size-4 text-fg-subtle" />}
            </button>
          );
        })}
      </div>

      {error && <p className="text-xs font-medium text-danger-fg">Couldn't send your answer. Tap again.</p>}
      {status && <p className="text-sm text-fg-subtle">{status}</p>}
    </div>
  );
}
