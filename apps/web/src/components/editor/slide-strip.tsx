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
import { restrictToHorizontalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronsRightLeftIcon,
  CopyIcon,
  GripHorizontalIcon,
  LayoutGridIcon,
  MousePointerClickIcon,
  PlusIcon,
  TimerIcon,
} from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { SlideContextMenu } from "@/components/editor/slide-context-menu";
import { SlideCanvas } from "@/components/slide-canvas";
import type { PresencePeer } from "@/lib/editor/use-presence";
import { buildRail, edgeLabel, QUESTION_KIND_LABEL, type RailItem, type RailSlide, STAGE_LABEL } from "@/lib/question";

export interface SlideStripProps {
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

type GroupRailItem = Extract<RailItem<Slide>, { kind: "group" }>;

function Thumbnail({
  entry,
  props,
  label,
  dragHandle,
  onSelect,
}: {
  entry: RailSlide<Slide>;
  props: SlideStripProps;
  label?: string;
  dragHandle?: React.ReactNode;
  onSelect?: () => void;
}) {
  const { slide, index } = entry;
  const isActive = slide.id === props.activeSlideId;
  const peers = props.peersBySlide.get(slide.id) ?? [];
  const select = onSelect ?? (() => props.onSwitchSlide(slide.id));
  return (
    <div className="group/thumb relative w-[88px] shrink-0" data-slide-id={slide.id}>
      <ContextMenu>
        <ContextMenuTrigger
          onClick={select}
          onContextMenu={() => props.onSwitchSlide(slide.id)}
          aria-label={`Slide ${index + 1}${label ? `, ${label}` : ""}`}
          aria-current={isActive ? "true" : undefined}
          className={cn(
            "relative block aspect-video w-full cursor-pointer overflow-hidden rounded-[3px] bg-surface ring-1 ring-hairline transition-shadow hover:ring-line",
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
            aria-label="Duplicate slide"
            className="absolute top-0.5 right-0.5 z-10 flex size-4 items-center justify-center rounded-[3px] bg-surface/90 text-fg-subtle opacity-0 shadow-sm transition-opacity group-hover/thumb:opacity-100 focus-visible:opacity-100 hover:text-fg-strong"
          >
            <CopyIcon className="size-2.5" />
          </button>
          <span className="absolute bottom-0.5 left-0.5 z-10 flex max-w-[calc(100%-1.25rem)] items-center gap-1 rounded-[3px] bg-surface/90 px-1 text-2xs leading-4 shadow-sm">
            <span className={cn("tabular-nums text-fg-muted", isActive && "font-semibold text-fg-strong")}>{index + 1}</span>
            {label && <span className="truncate font-medium text-fg-subtle">{label}</span>}
          </span>
          {peers.length > 0 && (
            <span
              className="absolute right-1 bottom-1 z-10 flex gap-0.5"
              title={peers.map((peer) => peer.name).join(", ")}
            >
              {peers.map((peer) => (
                <span
                  key={peer.clientId}
                  className="size-1.5 rounded-full ring-1 ring-white/80"
                  style={{ backgroundColor: peer.color }}
                />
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
    <span
      className={cn(
        "flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full text-2xs",
        timed ? "bg-brand-tint px-1.5 py-px font-medium text-fg-strong" : "px-0.5 text-fg-muted",
      )}
    >
      {timed ? <TimerIcon className="size-3" /> : <MousePointerClickIcon className="size-3" />}
      {label}
    </span>
  );
}

function GroupItem({
  item,
  props,
  dragHandle,
}: {
  item: GroupRailItem;
  props: SlideStripProps;
  dragHandle: React.ReactNode;
}) {
  const containsActive = item.entries.some((e) => e.slide.id === props.activeSlideId);
  const [open, setOpen] = useState(containsActive);
  const expanded = open || containsActive;
  const first = item.entries[0];
  if (!first) return null;
  const steps = item.entries.length;
  const kind = QUESTION_KIND_LABEL(item.question);
  if (steps === 1) {
    return <Thumbnail entry={first} props={props} label={kind} dragHandle={dragHandle} />;
  }

  if (!expanded) {
    return (
      <div className="relative shrink-0">
        {steps > 2 && (
          <div className="absolute inset-0 translate-x-1.5 -translate-y-1.5 rounded-[3px] bg-surface ring-1 ring-hairline" />
        )}
        <div className="absolute inset-0 translate-x-0.75 -translate-y-0.75 rounded-[3px] bg-surface ring-1 ring-hairline" />
        <div className="relative">
          <Thumbnail
            entry={first}
            props={props}
            label={`${steps} steps`}
            dragHandle={dragHandle}
            onSelect={() => {
              setOpen(true);
              props.onSwitchSlide(first.slide.id);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-1 rounded-md bg-recessed/70 px-1 py-1 ring-1 ring-hairline">
      <button
        type="button"
        onClick={() => setOpen(false)}
        disabled={containsActive}
        title={containsActive ? `${kind} contains the current slide` : `Collapse ${kind}`}
        aria-label={`Collapse ${kind}`}
        className="flex size-5 shrink-0 items-center justify-center rounded text-fg-subtle transition-colors hover:bg-tint hover:text-fg-strong disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronsRightLeftIcon className="size-3" />
      </button>
      {item.entries.map((entry, i) => (
        <Fragment key={entry.slide.id}>
          {i > 0 && <Edge label={edgeLabel(item.entries[i - 1]?.stage ?? null, item.question)} />}
          <Thumbnail
            entry={entry}
            props={props}
            label={entry.stage ? STAGE_LABEL[entry.stage] : undefined}
            dragHandle={i === 0 ? dragHandle : undefined}
          />
        </Fragment>
      ))}
    </div>
  );
}

function SortableStripItem({ item, props }: { item: RailItem<Slide>; props: SlideStripProps }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const handle = (
    <button
      type="button"
      {...attributes}
      {...listeners}
      aria-label="Drag to reorder"
      className="absolute top-0.5 left-0.5 z-10 flex h-4 w-5 cursor-grab items-center justify-center rounded-[3px] bg-surface/90 text-fg-muted opacity-0 shadow-sm transition-opacity group-hover/thumb:opacity-100 focus-visible:opacity-100 active:cursor-grabbing"
      onClick={(e) => e.stopPropagation()}
    >
      <GripHorizontalIcon className="size-3" />
    </button>
  );
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("relative flex shrink-0 items-center", isDragging && "z-50 opacity-60")}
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

export function SlideStrip(props: SlideStripProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const listRef = useRef<HTMLDivElement>(null);

  const items = buildRail(props.slides, props.elementsBySlide);

  useEffect(() => {
    if (!props.activeSlideId) return;
    const node = listRef.current?.querySelector(`[data-slide-id="${globalThis.CSS.escape(props.activeSlideId)}"]`);
    node?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [props.activeSlideId]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    props.onReorderSlides(arrayMove(items, oldIndex, newIndex).flatMap(slideIdsOf));
  }

  return (
    <div className="flex max-w-[calc(100vw-2rem)] items-center gap-1.5 rounded-[10px] border border-hairline bg-surface p-1.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <div
        ref={listRef}
        role="list"
        aria-label="Slides"
        className="flex min-w-0 items-center gap-1.5 overflow-x-auto overflow-y-hidden px-0.5 pt-2 pr-2 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToHorizontalAxis]}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={items.map((item) => item.id)} strategy={horizontalListSortingStrategy}>
            {items.map((item) => (
              <div key={item.id} role="listitem" className="flex shrink-0">
                <SortableStripItem item={item} props={props} />
              </div>
            ))}
          </SortableContext>
        </DndContext>
      </div>

      <button
        type="button"
        onClick={() => props.onAddSlide()}
        aria-label="Add slide"
        title="Add slide"
        className="flex h-[50px] w-[30px] shrink-0 items-center justify-center rounded-md bg-recessed text-fg-subtle transition-colors hover:bg-tint hover:text-fg-strong"
      >
        <PlusIcon className="size-4" />
      </button>
      <button
        type="button"
        onClick={props.onPickLayout}
        aria-label="Add slide from layout"
        title="Add slide from layout"
        className="flex size-6 shrink-0 items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-tint hover:text-fg-strong"
      >
        <LayoutGridIcon className="size-3.5" />
      </button>
    </div>
  );
}
