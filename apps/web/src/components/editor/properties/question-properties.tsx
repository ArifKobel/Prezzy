import type { SlideElement } from "@Prezzy/shared";
import { Switch } from "@Prezzy/ui/components/switch";
import { cn } from "@Prezzy/ui/lib/utils";
import { useEditorActions } from "@/lib/editor/editor-context";
import { STAGE_LABEL, stageOf } from "@/lib/question";

const RESPONSE_LIMITS = [1, 2, 3, 5];

export function QuestionProperties({ el }: { el: SlideElement }) {
  const { updateProps } = useEditorActions();
  const isCloud = el.type === "wordcloud";
  const isQuiz = !isCloud && el.props?.correctOption != null;
  const stage = stageOf(el);
  const timeScoring = el.props?.timeScoring ?? true;
  const maxResponses = el.props?.maxResponses ?? 1;

  return (
    <section className="flex flex-col gap-4">
      <div className="rounded-lg bg-recessed px-3 py-2.5 text-xs leading-relaxed text-fg-subtle">
        <span className="font-medium text-fg-strong">{STAGE_LABEL[stage]} slide.</span>{" "}
        Double-click the question on the slide to edit the text and answers. Changes apply to every step of this
        question.
      </div>

      {isQuiz && (
        <label className="flex items-center justify-between gap-3">
          <span className="flex flex-col">
            <span className="text-sm text-fg">Speed bonus</span>
            <span className="text-2xs text-fg-subtle">Faster right answers score more points</span>
          </span>
          <Switch checked={timeScoring} onCheckedChange={(checked) => updateProps({ id: el.id, props: { timeScoring: checked } })} />
        </label>
      )}

      {isCloud && (
        <div className="flex flex-col gap-2">
          <span className="text-sm text-fg">Answers per person</span>
          <div className="flex gap-1 rounded-md bg-recessed p-0.5">
            {RESPONSE_LIMITS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => updateProps({ id: el.id, props: { maxResponses: n } })}
                className={cn(
                  "h-7 flex-1 rounded-[5px] text-xs text-fg-subtle transition-colors hover:text-fg-strong",
                  maxResponses === n && "bg-surface font-medium text-fg-strong shadow-xs",
                )}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
