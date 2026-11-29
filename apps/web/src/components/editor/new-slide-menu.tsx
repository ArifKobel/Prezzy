import { cn } from "@Prezzy/ui/lib/utils";
import { BarChart3Icon, CircleCheckIcon, CloudIcon, QrCodeIcon, TrophyIcon } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import type { QuestionKind } from "@Prezzy/editor-doc";
import { SLIDE_LAYOUTS } from "@/lib/slide-layouts";

const CONTENT_LAYOUTS = ["blank", "title", "section", "title-body", "title-bullets", "image-left", "image-right", "image-full", "two-column", "big-quote"];

type AudienceItem = { id: string; label: string; hint: string; icon: ReactNode; question?: QuestionKind };

const AUDIENCE: AudienceItem[] = [
  { id: "poll", label: "Poll", hint: "Question, voting, results", icon: <BarChart3Icon />, question: "poll" },
  { id: "quiz", label: "Quiz", hint: "Right answer, points for speed", icon: <CircleCheckIcon />, question: "quiz" },
  { id: "wordcloud", label: "Word cloud", hint: "Short answers, live cloud", icon: <CloudIcon />, question: "wordcloud" },
  { id: "join-page", label: "Join", hint: "QR code and join code", icon: <QrCodeIcon /> },
  { id: "leaderboard", label: "Leaderboard", hint: "Quiz scores so far", icon: <TrophyIcon /> },
];

export function NewSlideMenu({
  mode = "new",
  onPickLayout,
  onAddQuestion,
  onClose,
}: {
  mode?: "new" | "change";
  onPickLayout: (layoutId: string) => void;
  onAddQuestion: (kind: QuestionKind) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const layouts = CONTENT_LAYOUTS.filter((id) => mode === "new" || id !== "blank").map((id) => SLIDE_LAYOUTS.find((l) => l.id === id)).filter((l) => l !== undefined);

  return (
    <>
      <div className="fixed inset-0 z-[60]" onClick={onClose} onPointerDown={(e) => e.stopPropagation()} />
      <div
        role="dialog"
        aria-label={mode === "change" ? "Change layout" : "New slide"}
        className={cn("absolute left-1/2 z-[61]", mode === "change" ? "top-[68px]" : "bottom-[92px]", "flex w-[min(600px,calc(100vw-2rem))] -translate-x-1/2 flex-col gap-4 rounded-[10px] border border-hairline bg-surface p-4 shadow-[0_8px_30px_rgba(0,0,0,0.08)]")}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <section className="flex flex-col gap-2">
          {mode === "change" ? (
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-xs font-medium text-fg-subtle">Change layout</h3>
              <span className="text-2xs text-fg-muted">Your text and images move into the new layout</span>
            </div>
          ) : (
            <h3 className="text-xs font-medium text-fg-subtle">Slide</h3>
          )}
          <div className="grid grid-cols-5 gap-2">
            {layouts.map((layout) => (
              <button
                key={layout.id}
                type="button"
                onClick={() => onPickLayout(layout.id)}
                className="group flex flex-col gap-1.5 rounded-md p-1 text-left transition-colors hover:bg-tint"
              >
                <div className="relative aspect-video w-full overflow-hidden rounded-[3px] bg-surface ring-1 ring-hairline group-hover:ring-line">
                  {layout.slots.map((slot, i) => (
                    <div
                      key={`${layout.id}-${i}`}
                      className={cn(
                        "absolute rounded-[1px]",
                        slot.type === "heading" ? "bg-fg/30" : slot.type === "text" ? "bg-fg/12" : "bg-fg-muted/25",
                      )}
                      style={{ left: `${slot.x}%`, top: `${slot.y}%`, width: `${slot.width}%`, height: `${slot.type === "heading" ? Math.min(slot.height, 10) : slot.height}%` }}
                    />
                  ))}
                </div>
                <span className="truncate px-0.5 text-2xs text-fg-subtle group-hover:text-fg-strong">{layout.label}</span>
              </button>
            ))}
          </div>
        </section>

        {mode === "new" && (
          <>
        <span className="h-px bg-hairline" />

        <section className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-xs font-medium text-fg-subtle">Audience</h3>
            <span className="text-2xs text-fg-muted">Questions add their own question, voting and results slides</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {AUDIENCE.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => (item.question ? onAddQuestion(item.question) : onPickLayout(item.id))}
                className="group flex flex-col gap-2 rounded-md bg-recessed p-2.5 text-left transition-colors hover:bg-tint"
              >
                <span className="flex size-7 items-center justify-center rounded-md bg-surface text-fg-subtle ring-1 ring-hairline group-hover:text-fg-strong [&_svg]:size-3.5">
                  {item.icon}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-xs font-medium text-fg-strong">{item.label}</span>
                  <span className="text-2xs leading-snug text-fg-muted">{item.hint}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
          </>
        )}
      </div>
    </>
  );
}
