import type { SlideElement } from "@Prezzy/shared";
import { Button } from "@Prezzy/ui/components/button";
import { Input } from "@Prezzy/ui/components/input";
import { useState } from "react";
import { Heading } from "@/components/interact/heading";
import { useInteractSession } from "@/components/interact/session-context";
import { useResponses } from "@/lib/api/interact";

export function WordCloudInteraction({ element }: { element: SlideElement }) {
  const { participantId, submit } = useInteractSession();
  const prompt = element.props?.prompt || "Share a word";
  const maxResponses = element.props?.maxResponses ?? 1;

  const { data: responses } = useResponses(element.id);
  const myResponseCount = responses?.filter((r) => r.participantId === participantId).length ?? 0;
  const remaining = maxResponses - myResponseCount;

  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const word = value.trim();
    if (!word || submitting || remaining <= 0) return;
    setSubmitting(true);
    setError(false);
    try {
      await submit(element.id, word);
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
      <Heading
        title={prompt}
        body={maxResponses > 1 ? `${remaining} of ${maxResponses} answers left` : undefined}
      />
      <div className="flex flex-col gap-3">
        <Input
          size="lg"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Your answer"
          maxLength={30}
          aria-invalid={error || undefined}
        />
        <Button type="submit" size="lg" className="w-full" disabled={!value.trim()} loading={submitting}>
          Send
        </Button>
        {error && <p className="text-xs font-medium text-danger-fg">Couldn't send. Try again.</p>}
      </div>
    </form>
  );
}
