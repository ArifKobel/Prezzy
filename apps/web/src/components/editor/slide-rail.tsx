import type { PresentationTheme, Slide, SlideElement } from "@Prezzy/shared";
import { ContextMenu, ContextMenuTrigger } from "@Prezzy/ui/components/context-menu";
import { cn } from "@Prezzy/ui/lib/utils";
import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDownIcon, CopyIcon, GripVerticalIcon, LayoutGridIcon, MousePointerClickIcon, PlusIcon, TimerIcon } from "lucide-react";
import { useState } from "react";
import { SlideContextMenu } from "@/components/editor/slide-context-menu";
import { SlideCanvas } from "@/components/slide-canvas";
import { buildRail, edgeLabel, QUESTION_KIND_LABEL, type RailItem, type RailSlide, STAGE_LABEL } from "@/lib/question";
import type { PresencePeer } from "@/lib/editor/use-presence";

interface RailProps {
  slides: Slide[];
  activeSlideId: string | null;
  elementsBySlide: Map<string, SlideElement[]>;
  peersBySlide: Map<string, PresencePeer[]>;
  onSwitchSlide: (id: string) => void;
  onAddSlide: (afterSlideId?: string) => void;
  onDuplicateSlide: (id: string) => void;
  onDeleteSlide: (id: string) => void;
  onReorderSlides: (slideIds: string[]) => void;
  onSetSlideBg: (slideId: string, bg: string | null) => void;
  onPickLayout: () => void;
  theme?: PresentationTheme | null;
}

function Thumbnail({
  entry,
  props,
  label,
  dragHandle,
}: {
  entry: RailSlide<Slide>;
  props: RailProps;
  label?: string;
  dragHandle?: React.ReactNode;
}) {
  const { slide, index } = entry;
  const isActive = slide.id === props.activeSlideId;
  const peers = props.peersBySlide.get(slide.id) ?? [];
  return (
    <div className="group/thumb flex gap-1.5">
      <span
        className={cn(
          "w-4 shrink-0 pt-0.5 text-right text-2xs tabular-nums text-fg-muted",
          isActive && "font-semibold text-fg-strong",
        )}
      >
        {index + 1}
      </span>
      <ContextMenu>
        <ContextMenuTrigger
          onClick={() => props.onSwitchSlide(slide.id)}
          onContextMenu={() => props.onSwitchSlide(slide.id)}
          className={cn(
            "relative block aspect-video min-w-0 flex-1 cursor-pointer overflow-hidden rounded-md ring-1 ring-hairline transition-shadow hover:ring-line",
            isActive && "ring-2 ring-fg-strong hover:ring-fg-strong",
          )}
        >
          {dragHandle}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              props.onDuplicateSlide(slide.id);
            }}
            title="Duplicate slide"
            className="absolute top-1 right-1 z-10 flex size-5 items-center justify-center rounded bg-surface/90 text-fg-subtle opacity-0 shadow-sm transition-opacity group-hover/thumb:opacity-100 hover:text-fg-strong"
          >
            <CopyIcon className="size-3" />
          </button>
          {label && (
            <span className="absolute bottom-1 left-1 z-10 rounded bg-surface/90 px-1 text-2xs font-medium text-fg-subtle shadow-sm">
              {label}
            </span>
          )}
          {peers.length > 0 && (
            <span className="absolute right-1 bottom-1 z-10 flex gap-0.5" title={peers.map((peer) => peer.name).join(", ")}>
              {peers.map((peer) => (
                <span key={peer.clientId} className="size-2 rounded-full ring-1 ring-white/80" style={{ backgroundColor: peer.color }} />
              ))}
            </span>
          )}
          <SlideCanvas
            elements={props.elementsBySlide.get(slide.id) ?? []}
            className="pointer-events-none h-full w-full"
            scaleToFit
            showPlaceholders
            theme={props.theme}
            slideBg={slide.bg}
          />
        </ContextMenuTrigger>
        <SlideContextMenu
          canDelete={props.slides.length > 1}
          bg={slide.bg}
          onAddAfter={() => props.onAddSlide(slide.id)}
          onPickLayout={props.onPickLayout}
          onDuplicate={() => props.onDuplicateSlide(slide.id)}
          onDelete={() => props.onDeleteSlide(slide.id)}
          onSetBg={(bg) => props.onSetSlideBg(slide.id, bg)}
        />
      </ContextMenu>
    </div>
  );
}

function Edge({ label }: { label: string }) {
  const timed = label !== "Click";
  return (
    <div className="flex items-center gap-1.5 py-0.5 pl-[1.375rem]">
      <span className="h-3 w-px bg-line" />
      <span
        className={cn(
          "flex items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-px text-2xs",
          timed ? "bg-brand-tint font-medium text-fg-strong" : "text-fg-muted",
        )}
      >
        {timed ? <TimerIcon className="size-2.5" /> : <MousePointerClickIcon className="size-2.5" />}
        {label}
      </span>
    </div>
  );
}

function GroupItem({
  item,
  props,
  dragHandle,
}: {
  item: Extract<RailItem<Slide>, { kind: "group" }>;
  props: RailProps;
  dragHandle: React.ReactNode;
}) {
  const containsActive = item.entries.some((e) => e.slide.id === props.activeSlideId);
  const [open, setOpen] = useState(containsActive);
  const expanded = open || containsActive;
  const first = item.entries[0];
  if (!first) return null;
  const steps = item.entries.length;
  if (steps === 1) {
    return <Thumbnail entry={first} props={props} label={QUESTION_KIND_LABEL(item.question)} dragHandle={dragHandle} />;
  }

  return (
    <div className={cn("rounded-lg pb-1.5", expanded && "bg-recessed/70 ring-1 ring-hairline")}>
      <button
        type="button"
        onClick={() => {
          if (containsActive) setOpen(false);
          else setOpen((v) => !v);
          if (!expanded) props.onSwitchSlide(first.slide.id);
        }}
        className="flex w-full items-center gap-1 px-1.5 pt-1.5 pb-1 text-left text-2xs text-fg-subtle hover:text-fg-strong"
      >
        <ChevronDownIcon className={cn("size-3 transition-transform", !expanded && "-rotate-90")} />
        <span className="font-semibold text-fg-strong">{QUESTION_KIND_LABEL(item.question)}</span>
        <span className="ml-auto text-fg-muted tabular-nums">{steps} {steps === 1 ? "step" : "steps"}</span>
      </button>
      {expanded ? (
        <div className="flex flex-col pr-1.5">
          {item.entries.map((entry, i) => (
            <div key={entry.slide.id}>
              {i > 0 && <Edge label={edgeLabel(item.entries[i - 1]?.stage ?? null, item.question)} />}
              <Thumbnail
                entry={entry}
                props={props}
                label={entry.stage ? STAGE_LABEL[entry.stage] : undefined}
                dragHandle={i === 0 ? dragHandle : undefined}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="relative pr-1.5">
          {steps > 1 && (
            <>
              <div className="absolute inset-y-0 right-0 left-[1.375rem] translate-x-1 translate-y-1 rounded-md bg-surface ring-1 ring-hairline" />
              {steps > 2 && (
                <div className="absolute inset-y-0 right-0 left-[1.375rem] translate-x-0.5 translate-y-0.5 rounded-md bg-surface ring-1 ring-hairline" />
              )}
            </>
          )}
          <div className="relative">
            <Thumbnail entry={first} props={props} label={`${steps} steps`} dragHandle={dragHandle} />
          </div>
        </div>
      )}
    </div>
  );
}

function SortableRailItem({ item, props }: { item: RailItem<Slide>; props: RailProps }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const handle = (
    <button
      type="button"
      {...attributes}
      {...listeners}
      aria-label="Drag to reorder"
      className="absolute inset-y-0 left-0 z-10 flex w-4 cursor-grab items-center justify-center opacity-0 transition-opacity group-hover/thumb:opacity-100 active:cursor-grabbing"
      onClick={(e) => e.stopPropagation()}
    >
      <GripVerticalIcon className="size-3 text-fg-muted" />
    </button>
  );
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("relative", isDragging && "z-50 opacity-60")}
    >
      {item.kind === "slide" ? (
        <Thumbnail entry={item.entry} props={props} dragHandle={handle} />
      ) : (
        <GroupItem item={item} props={props} dragHandle={handle} />
      )}
    </div>
  );
}

const slideIdsOf = (item: RailItem<Slide>): string[] =>
  item.kind === "slide" ? [item.id] : item.entries.map((e) => e.slide.id);

export function SlideRail(props: RailProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const items = buildRail(props.slides, props.elementsBySlide);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    props.onReorderSlides(arrayMove(items, oldIndex, newIndex).flatMap(slideIdsOf));
  }

  return (
    <div className="flex w-[200px] shrink-0 flex-col overflow-hidden border-r border-hairline bg-surface">
      <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto py-3 pr-3 pl-1.5">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis, restrictToParentElement]}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
            {items.map((item) => (
              <SortableRailItem key={item.id} item={item} props={props} />
            ))}
          </SortableContext>
        </DndContext>

        <div className="group relative ml-[1.375rem]">
          <button
            type="button"
            onClick={() => props.onAddSlide()}
            className="flex aspect-video w-full flex-col items-center justify-center gap-1 rounded-md border border-dashed border-line text-fg-muted transition-colors hover:border-fg-muted hover:text-fg-strong"
          >
            <PlusIcon className="size-4" />
            <span className="text-2xs font-medium">Add slide</span>
          </button>
          <button
            type="button"
            onClick={props.onPickLayout}
            title="Add slide from layout"
            className="absolute right-1 bottom-1 flex size-5 items-center justify-center rounded bg-surface text-fg-subtle opacity-0 shadow-sm transition-opacity group-hover:opacity-100 hover:text-fg-strong"
          >
            <LayoutGridIcon className="size-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
