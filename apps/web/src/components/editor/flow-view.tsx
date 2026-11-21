import type { PresentationTheme, Slide, SlideElement } from "@Prezzy/shared";
import { cn } from "@Prezzy/ui/lib/utils";
import { ChevronsLeftRightIcon, ChevronsRightLeftIcon, MousePointerClickIcon, TimerIcon } from "lucide-react";
import { Fragment, useState } from "react";
import { SlideCanvas } from "@/components/slide-canvas";
import { buildRail, edgeLabel, QUESTION_KIND_LABEL, type RailItem, type RailSlide, STAGE_LABEL } from "@/lib/question";

interface FlowProps {
  slides: Slide[];
  elementsBySlide: Map<string, SlideElement[]>;
  activeSlideId: string | null;
  theme?: PresentationTheme | null;
  onOpen: (slideId: string) => void;
}

function Card({ entry, props, caption }: { entry: RailSlide<Slide>; props: FlowProps; caption?: string }) {
  const active = entry.slide.id === props.activeSlideId;
  return (
    <button type="button" onClick={() => props.onOpen(entry.slide.id)} className="group flex w-52 shrink-0 flex-col gap-1.5 text-left">
      <div
        className={cn(
          "aspect-video w-full overflow-hidden rounded-lg bg-surface shadow-xs ring-1 ring-hairline transition-shadow group-hover:shadow-md",
          active && "ring-2 ring-fg-strong",
        )}
      >
        <SlideCanvas
          elements={props.elementsBySlide.get(entry.slide.id) ?? []}
          className="pointer-events-none h-full w-full"
          scaleToFit
          showPlaceholders
          theme={props.theme}
          slideBg={entry.slide.bg}
        />
      </div>
      <span className="flex items-baseline gap-1.5 px-0.5 text-xs">
        <span className="text-fg-muted tabular-nums">{entry.index + 1}</span>
        <span className="truncate text-fg-subtle group-hover:text-fg-strong">{caption ?? entry.slide.title}</span>
      </span>
    </button>
  );
}

function Edge({ label }: { label: string }) {
  const timed = label !== "Click";
  return (
    <div className="relative flex w-24 shrink-0 items-center justify-center self-center">
      <span className="absolute inset-x-1 top-1/2 h-px bg-line" />
      <span className="absolute top-1/2 right-1 size-1.5 -translate-y-1/2 rotate-45 border-t border-r border-line" />
      <span
        className={cn(
          "relative flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-2xs ring-1",
          timed ? "bg-brand-tint font-medium text-fg-strong ring-transparent" : "bg-surface text-fg-subtle ring-hairline",
        )}
      >
        {timed ? <TimerIcon className="size-3" /> : <MousePointerClickIcon className="size-3" />}
        {label}
      </span>
    </div>
  );
}

function Group({ item, props }: { item: Extract<RailItem<Slide>, { kind: "group" }>; props: FlowProps }) {
  const [open, setOpen] = useState(false);
  const first = item.entries[0];
  if (!first) return null;
  const steps = item.entries.length;
  if (steps === 1) return <Card entry={first} props={props} caption={QUESTION_KIND_LABEL(item.question)} />;
  const header = (
    <div className="flex items-center gap-2 px-0.5 pb-2 text-xs">
      <span className="font-medium text-fg-strong">{QUESTION_KIND_LABEL(item.question)}</span>
      <span className="text-fg-muted">
        {steps} {steps === 1 ? "step" : "steps"}
      </span>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="ml-auto flex items-center gap-1 rounded-md px-1.5 py-0.5 text-fg-subtle hover:bg-tint hover:text-fg-strong"
      >
        {open ? <ChevronsRightLeftIcon className="size-3" /> : <ChevronsLeftRightIcon className="size-3" />}
        {open ? "Collapse" : "Expand"}
      </button>
    </div>
  );

  if (!open) {
    return (
      <div className="flex shrink-0 flex-col">
        {header}
        <div className="relative">
          {steps > 2 && <div className="absolute top-0 left-0 aspect-video w-52 translate-x-3 -translate-y-3 rounded-lg bg-surface ring-1 ring-hairline" />}
          {steps > 1 && <div className="absolute top-0 left-0 aspect-video w-52 translate-x-1.5 -translate-y-1.5 rounded-lg bg-surface ring-1 ring-hairline" />}
          <div className="relative">
            <Card entry={first} props={props} caption={item.question.props?.question || item.question.props?.prompt || first.slide.title || undefined} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 flex-col rounded-xl bg-surface/70 p-3 ring-1 ring-hairline">
      {header}
      <div className="flex items-center">
        {item.entries.map((entry, i) => (
          <Fragment key={entry.slide.id}>
            {i > 0 && <Edge label={edgeLabel(item.entries[i - 1]?.stage ?? null, item.question)} />}
            <Card entry={entry} props={props} caption={entry.stage ? STAGE_LABEL[entry.stage] : undefined} />
          </Fragment>
        ))}
      </div>
    </div>
  );
}

export function FlowView(props: FlowProps) {
  const items = buildRail(props.slides, props.elementsBySlide);
  return (
    <div className="h-full w-full overflow-auto bg-canvas bg-[radial-gradient(var(--color-line)_1px,transparent_1px)] [background-size:18px_18px]">
      <div className="flex min-h-full w-max items-center px-12 py-16">
        {items.map((item, i) => (
          <Fragment key={item.id}>
            {i > 0 && <Edge label="Click" />}
            {item.kind === "slide" ? (
              <div className="flex flex-col">
                <Card entry={item.entry} props={props} />
              </div>
            ) : (
              <Group item={item} props={props} />
            )}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
