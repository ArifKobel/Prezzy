import { Tooltip, TooltipProvider } from "@Prezzy/ui/components/tooltip";
import { cn } from "@Prezzy/ui/lib/utils";
import {
  AlignLeftIcon,
  BarChart3Icon,
  CircleCheckIcon,
  CloudIcon,
  HeadingIcon,
  ImageIcon,
  QrCodeIcon,
  SquareIcon,
  TrophyIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEditorActions, useEditorCtxState } from "@/lib/editor/editor-context";

type Tool = { label: string; hint: string; icon: ReactNode; run: () => void; disabled?: boolean };

export function ToolDock({ className }: { className?: string }) {
  const actions = useEditorActions();
  const { activeSlideId, hasInteractiveElement } = useEditorCtxState();
  const noSlide = !activeSlideId;

  const groups: Tool[][] = [
    [
      { label: "Heading", hint: "Big title text", icon: <HeadingIcon />, run: () => actions.addElement("heading"), disabled: noSlide },
      { label: "Text", hint: "Body text and lists", icon: <AlignLeftIcon />, run: () => actions.addElement("text"), disabled: noSlide },
      { label: "Image", hint: "Upload or paste a link", icon: <ImageIcon />, run: () => actions.addElement("image"), disabled: noSlide },
      { label: "Shape", hint: "Rectangle or circle", icon: <SquareIcon />, run: () => actions.addElement("shape"), disabled: noSlide },
    ],
    [
      { label: "Poll", hint: "Adds question, voting and results slides", icon: <BarChart3Icon />, run: () => actions.addQuestion("poll") },
      { label: "Quiz", hint: "One right answer, points for speed", icon: <CircleCheckIcon />, run: () => actions.addQuestion("quiz") },
      { label: "Word cloud", hint: "Short answers grow into a cloud", icon: <CloudIcon />, run: () => actions.addQuestion("wordcloud") },
    ],
    [
      { label: "Join QR code", hint: "Phones scan it to join", icon: <QrCodeIcon />, run: () => actions.addElement("qrcode"), disabled: noSlide || hasInteractiveElement },
      { label: "Leaderboard", hint: "Top quiz scores so far", icon: <TrophyIcon />, run: () => actions.addElement("leaderboard"), disabled: noSlide || hasInteractiveElement },
    ],
  ];

  return (
    <TooltipProvider>
      <div
        className={cn(
          "flex flex-col gap-0.5 rounded-[10px] border border-hairline bg-surface p-[5px] shadow-[0_1px_3px_rgba(0,0,0,0.04)]",
          className,
        )}
      >
        {groups.map((group, gi) => (
          <div key={group[0].label} className="flex flex-col gap-0.5">
            {gi > 0 && <span className="mx-1.5 my-1 h-px bg-hairline" />}
            {group.map((tool) => (
              <Tooltip
                key={tool.label}
                side="right"
                content={
                  <span className="flex flex-col py-0.5">
                    <span>{tool.label}</span>
                    <span className="font-normal text-fg-muted">{tool.hint}</span>
                  </span>
                }
              >
                <button
                  type="button"
                  aria-label={tool.label}
                  disabled={tool.disabled}
                  onClick={tool.run}
                  className="flex size-[34px] items-center justify-center rounded-[7px] text-fg-subtle transition-colors hover:bg-tint hover:text-fg-strong disabled:pointer-events-none disabled:opacity-35 [&_svg]:size-[17px] [&_svg]:stroke-[1.7]"
                >
                  {tool.icon}
                </button>
              </Tooltip>
            ))}
          </div>
        ))}
      </div>
    </TooltipProvider>
  );
}
