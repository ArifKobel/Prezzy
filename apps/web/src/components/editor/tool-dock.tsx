import type { ElementType } from "@Prezzy/shared";
import { Tooltip, TooltipProvider } from "@Prezzy/ui/components/tooltip";
import { cn } from "@Prezzy/ui/lib/utils";
import { AlignLeftIcon, BlocksIcon, HeadingIcon, ImageIcon, QrCodeIcon, SquareIcon, TrophyIcon, XIcon } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { useEditorActions, useEditorCtxState } from "@/lib/editor/editor-context";

type Tool = { type: ElementType; label: string; hint: string; icon: ReactNode };

const TOOLS: Tool[] = [
  { type: "heading", label: "Heading", hint: "Big title text", icon: <HeadingIcon /> },
  { type: "text", label: "Text", hint: "Body text and lists", icon: <AlignLeftIcon /> },
  { type: "image", label: "Image", hint: "Upload or paste a link", icon: <ImageIcon /> },
  { type: "shape", label: "Shape", hint: "Rectangle or circle", icon: <SquareIcon /> },
];

type Component = { type: ElementType; label: string; hint: string; icon: ReactNode; preview: ReactNode };

const COMPONENT_GROUPS: { title: string; items: Component[] }[] = [
  {
    title: "Audience",
    items: [
      {
        type: "qrcode",
        label: "Join code",
        hint: "QR code and code so phones can join. Works on any slide, for example the title.",
        icon: <QrCodeIcon />,
        preview: (
          <div className="flex h-full items-center justify-center gap-2">
            <div className="grid size-8 grid-cols-3 gap-px rounded-[2px] bg-surface p-1 ring-1 ring-hairline">
              {[1, 0, 1, 0, 1, 0, 1, 1, 0].map((on, i) => (
                <span key={`q${i}`} className={on ? "bg-fg/60" : ""} />
              ))}
            </div>
            <div className="flex flex-col gap-1">
              <span className="h-1 w-10 rounded-full bg-fg/15" />
              <span className="text-[10px] font-semibold tracking-wider text-fg/60">482 913</span>
            </div>
          </div>
        ),
      },
      {
        type: "leaderboard",
        label: "Leaderboard",
        hint: "Top quiz scores so far. Updates live while you present.",
        icon: <TrophyIcon />,
        preview: (
          <div className="flex h-full flex-col justify-center gap-1 px-4">
            {[86, 64, 48].map((w, i) => (
              <div key={w} className="flex items-center gap-1.5">
                <span className="w-2 text-[8px] font-semibold text-fg/50">{i + 1}</span>
                <span className="h-1.5 rounded-full bg-fg/20" style={{ width: `${w}%` }} />
              </div>
            ))}
          </div>
        ),
      },
    ],
  },
];

const ISLAND = "rounded-[10px] border border-hairline bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.04)]";

const BUTTON =
  "flex size-[34px] items-center justify-center rounded-[7px] text-fg-subtle transition-colors hover:bg-tint hover:text-fg-strong disabled:pointer-events-none disabled:opacity-35 [&_svg]:size-[17px] [&_svg]:stroke-[1.7]";

export function ToolDock({ className }: { className?: string }) {
  const actions = useEditorActions();
  const { activeSlideId, hasInteractiveElement } = useEditorCtxState();
  const [open, setOpen] = useState(false);
  const noSlide = !activeSlideId;

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <TooltipProvider>
      <div
        className={cn("relative", className)}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className={cn("flex flex-col gap-0.5 p-[5px]", ISLAND)}>
          {TOOLS.map((tool) => (
            <Tooltip
              key={tool.type}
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
                disabled={noSlide}
                onClick={() => actions.addElement(tool.type)}
                className={BUTTON}
              >
                {tool.icon}
              </button>
            </Tooltip>
          ))}
          <span className="mx-1.5 my-1 h-px bg-hairline" />
          <Tooltip side="right" content="Components">
            <button
              type="button"
              aria-label="Components"
              aria-expanded={open}
              disabled={noSlide}
              onClick={() => setOpen((v) => !v)}
              className={cn(BUTTON, open && "bg-tint text-fg-strong")}
            >
              <BlocksIcon />
            </button>
          </Tooltip>
        </div>

        {open && (
          <div className={cn("absolute left-[calc(100%+8px)] top-1/2 flex w-[264px] -translate-y-1/2 flex-col", ISLAND)}>
            <div className="flex h-11 items-center justify-between border-b border-hairline pl-3 pr-1.5">
              <span className="text-sm font-medium text-fg-strong">Components</span>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="flex size-7 items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-tint hover:text-fg-strong [&_svg]:size-3.5"
              >
                <XIcon />
              </button>
            </div>
            <div className="flex flex-col gap-4 p-3">
              {COMPONENT_GROUPS.map((group) => (
                <section key={group.title} className="flex flex-col gap-2">
                  <h3 className="text-xs font-medium text-fg-subtle">{group.title}</h3>
                  {group.items.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      disabled={hasInteractiveElement}
                      onClick={() => {
                        actions.addElement(item.type);
                        setOpen(false);
                      }}
                      className="group flex flex-col overflow-hidden rounded-md text-left ring-1 ring-hairline transition-colors hover:ring-line disabled:pointer-events-none disabled:opacity-40"
                    >
                      <div className="h-16 bg-recessed">{item.preview}</div>
                      <div className="flex flex-col gap-0.5 px-2.5 py-2">
                        <span className="text-xs font-medium text-fg-strong">{item.label}</span>
                        <span className="text-2xs leading-snug text-fg-muted">{item.hint}</span>
                      </div>
                    </button>
                  ))}
                </section>
              ))}
              {hasInteractiveElement && (
                <p className="text-2xs leading-snug text-fg-muted">This slide already has a question. Put audience components on another slide.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
