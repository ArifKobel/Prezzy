import type { SlideElement } from "@Prezzy/shared";
import { Button } from "@Prezzy/ui/components/button";
import { Input } from "@Prezzy/ui/components/input";
import { useEffect, useState } from "react";
import { Heading } from "@/components/interact/heading";
import { useInteractSession } from "@/components/interact/session-context";
import { useResponses } from "@/lib/api/interact";
import { sourceIdOf, timerOf } from "@/lib/question";

export function WordCloudInteraction({ element }: { element: SlideElement }) {
  const { participantId, liveSince, submit } = useInteractSession();
  const prompt = element.props?.prompt || "Share a word";
  const maxResponses = element.props?.maxResponses ?? 1;
  const timerSeconds = timerOf(element);
  const sourceId = sourceIdOf(element);

  const { data: responses } = useResponses(sourceId);
  const myResponseCount = responses?.filter((r) => r.participantId === participantId).length ?? 0;
  const remaining = maxResponses - myResponseCount;

  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const timed = timerSeconds > 0 && !!liveSince;
  useEffect(() => {
    if (!timed) return;
    const interval = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [timed]);

  const timeLeft = timed && liveSince ? Math.max(0, timerSeconds - (now - liveSince) / 1000) : null;
  const closed = timeLeft === 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const word = value.trim();
    if (!word || submitting || remaining <= 0 || closed) return;
    setSubmitting(true);
    setError(false);
    try {
      await submit(sourceId, word);
      setValue("");
    } catch {
      setError(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (remaining <= 0) {
    return <Heading title={prompt} body="Thanks, your answer is on the screen." />;
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Heading
          title={prompt}
          body={maxResponses > 1 && !closed ? `${remaining} of ${maxResponses} answers left` : undefined}
        />
        {timeLeft !== null && (
          <div className="flex items-center gap-3">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-tint">
              <div
                className="h-full rounded-full bg-fg-strong transition-[width] duration-200 ease-linear"
                style={{ width: `${(timeLeft / timerSeconds) * 100}%` }}
              />
            </div>
            <span className="w-6 text-right text-sm text-fg-subtle tabular-nums">{Math.ceil(timeLeft)}</span>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-3">
        <Input
          size="lg"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Your answer"
          maxLength={30}
          disabled={closed}
          aria-invalid={error || undefined}
        />
        <Button type="submit" size="lg" className="w-full" disabled={!value.trim() || closed} loading={submitting}>
          Send
        </Button>
        {error && <p className="text-xs font-medium text-danger-fg">Couldn't send. Try again.</p>}
        {closed && <p className="text-sm text-fg-subtle">Time's up.</p>}
      </div>
    </form>
  );
}
