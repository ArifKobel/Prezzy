import { cn } from "@Prezzy/ui/lib/utils";
import { LinkIcon, SearchIcon, UploadIcon } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useEditorActions, useEditorCtxState } from "@/lib/editor/editor-context";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  ELEMENT_REGISTRY,
  type ElementCategory,
  matchesQuery,
  type RegistryElement,
} from "@/lib/editor/element-registry";

type InsertPanelKind = "text" | "elements" | "media";

const TITLES: Record<InsertPanelKind, string> = {
  text: "Text",
  elements: "Elements",
  media: "Media",
};

const ELEMENT_CATEGORIES = CATEGORY_ORDER.filter((c) => c !== "text");

const PREVIEW_LIMIT: Partial<Record<ElementCategory, number>> = { shapes: 6 };

const TILE_LAYOUT: Record<ElementCategory, { grid: string; preview: string; showLabel: boolean }> = {
  audience: { grid: "grid-cols-2", preview: "aspect-[4/3]", showLabel: true },
  widgets: { grid: "grid-cols-2", preview: "aspect-[4/3]", showLabel: true },
  shapes: { grid: "grid-cols-3", preview: "aspect-square", showLabel: false },
  media: { grid: "grid-cols-3", preview: "aspect-square", showLabel: true },
  text: { grid: "grid-cols-1", preview: "aspect-[4/1]", showLabel: false },
};

const INTERACTIVE_HINT = "This slide already has an interactive element. Add another one on a new slide.";

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

export function InsertPanel({
  panel,
  onClose,
  className,
}: {
  panel: InsertPanelKind;
  onClose: () => void;
  className?: string;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <section
      aria-label={TITLES[panel]}
      className={cn(
        "flex w-[300px] flex-col overflow-hidden rounded-[10px] border border-hairline bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.04)]",
        className,
      )}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {panel === "elements" && <ElementsBody />}
      {panel === "text" && <TextBody />}
      {panel === "media" && <MediaBody />}
    </section>
  );
}

function PanelHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 px-3 pt-3 pb-2">
      <h2 className="text-sm font-semibold text-fg-strong">{title}</h2>
      {children}
    </div>
  );
}

function PanelBody({ children }: { children: ReactNode }) {
  return <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 pt-1 pb-3.5">{children}</div>;
}

function ElementsBody() {
  const actions = useEditorActions();
  const { activeSlideId, hasInteractiveElement } = useEditorCtxState();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ElementCategory | "all">("all");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || isEditableTarget(e.target)) return;
      e.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const available = useMemo(
    () => ELEMENT_REGISTRY.filter((item) => item.category !== "text"),
    [],
  );
  const chips = useMemo(
    () => ELEMENT_CATEGORIES.filter((c) => available.some((item) => item.category === c)),
    [available],
  );
  const searching = query.trim().length > 0;
  const results = useMemo(
    () =>
      available.filter(
        (item) => (category === "all" || item.category === category) && matchesQuery(item, query),
      ),
    [available, category, query],
  );
  const sections = chips
    .map((c) => ({ category: c, items: results.filter((item) => item.category === c) }))
    .filter((s) => s.items.length > 0);

  function insert(item: RegistryElement) {
    item.insert(actions);
  }

  return (
    <>
      <PanelHeader title="Elements">
        <label className="flex h-9 items-center gap-2 rounded-lg bg-recessed px-2.5 text-fg-muted focus-within:ring-1 focus-within:ring-line">
          <SearchIcon className="size-[15px] shrink-0" strokeWidth={2} />
          <input
            ref={inputRef}
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.stopPropagation();
                e.nativeEvent.stopImmediatePropagation();
                setQuery("");
              }
            }}
            placeholder="Search elements"
            aria-label="Search elements"
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-fg-strong outline-none placeholder:text-fg-muted"
          />
          {!searching && (
            <kbd className="rounded-[4px] border border-hairline bg-surface px-1 font-sans text-2xs leading-4 text-fg-placeholder">
              /
            </kbd>
          )}
        </label>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Categories">
          <CategoryChip label="All" active={category === "all"} onClick={() => setCategory("all")} />
          {chips.map((c) => (
            <CategoryChip
              key={c}
              label={CATEGORY_LABELS[c]}
              active={category === c}
              onClick={() => setCategory(c)}
            />
          ))}
        </div>
      </PanelHeader>
      <PanelBody>
        {sections.length === 0 && (
          <p className="px-1 pt-6 text-center text-xs text-fg-muted">
            Nothing matches "{query.trim()}". Try a shorter word.
          </p>
        )}
        {sections.map((section) => {
          const collapsed = category === "all" && !searching;
          const limit = collapsed ? PREVIEW_LIMIT[section.category] : undefined;
          const shown = limit ? section.items.slice(0, limit) : section.items;
          const canSeeAll = collapsed && chips.length > 1;
          const layout = TILE_LAYOUT[section.category];
          const blocked = section.items.some((item) => item.interactive) && hasInteractiveElement;
          return (
            <section key={section.category}>
              <div className="mb-2 flex items-baseline justify-between">
                <h3 className="text-xs font-semibold text-fg-strong">{CATEGORY_LABELS[section.category]}</h3>
                {canSeeAll && (
                  <button
                    type="button"
                    onClick={() => setCategory(section.category)}
                    className="text-xs text-fg-muted transition-colors hover:text-fg-strong"
                  >
                    See all
                  </button>
                )}
              </div>
              <div className={cn("grid gap-2", layout.grid)}>
                {shown.map((item) => (
                  <Tile
                    key={item.id}
                    item={item}
                    previewClass={layout.preview}
                    showLabel={layout.showLabel}
                    disabled={!activeSlideId || (item.interactive === true && hasInteractiveElement)}
                    onInsert={() => insert(item)}
                  />
                ))}
              </div>
              {blocked && <p className="mt-2 text-2xs leading-snug text-fg-muted">{INTERACTIVE_HINT}</p>}
            </section>
          );
        })}
      </PanelBody>
    </>
  );
}

function CategoryChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex h-[26px] items-center rounded-full px-2.5 text-xs font-medium transition-colors",
        active ? "bg-contrast text-fg-inverse" : "bg-recessed text-fg-subtle hover:bg-tint hover:text-fg-strong",
      )}
    >
      {label}
    </button>
  );
}

function Tile({
  item,
  previewClass,
  showLabel,
  disabled,
  onInsert,
}: {
  item: RegistryElement;
  previewClass: string;
  showLabel: boolean;
  disabled: boolean;
  onInsert: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={showLabel ? undefined : item.label}
      title={showLabel ? undefined : item.label}
      disabled={disabled}
      onClick={onInsert}
      className="group flex flex-col gap-[5px] text-left disabled:cursor-not-allowed disabled:opacity-40"
    >
      <span
        className={cn(
          "flex w-full items-center justify-center overflow-hidden rounded-lg bg-recessed transition-colors group-enabled:group-hover:bg-tint",
          previewClass,
        )}
      >
        {item.preview}
      </span>
      {showLabel && <span className="truncate text-xs text-fg-subtle">{item.label}</span>}
    </button>
  );
}

function TextBody() {
  const actions = useEditorActions();
  const { activeSlideId } = useEditorCtxState();
  const presets = ELEMENT_REGISTRY.filter((item) => item.category === "text");

  return (
    <>
      <PanelHeader title="Text" />
      <PanelBody>
        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold text-fg-strong">Default text styles</h3>
          {presets.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={!activeSlideId}
              onClick={() => item.insert(actions)}
              className="flex w-full items-center rounded-lg bg-recessed px-3 py-3 text-left text-fg-strong transition-colors hover:bg-tint disabled:cursor-not-allowed disabled:opacity-40"
            >
              {item.preview}
            </button>
          ))}
        </section>
        <p className="px-1 text-2xs leading-snug text-fg-muted">
          Click a style to add it to the slide, then type to replace the text.
        </p>
      </PanelBody>
    </>
  );
}

function MediaBody() {
  const actions = useEditorActions();
  const { activeSlideId, uploadingImageId } = useEditorCtxState();
  const disabled = !activeSlideId;
  const mediaItems = ELEMENT_REGISTRY.filter((item) => item.category === "media" && item.id !== "image");

  return (
    <>
      <PanelHeader title="Media" />
      <PanelBody>
        <section className="flex flex-col gap-2">
          <button
            type="button"
            disabled={disabled || uploadingImageId !== null}
            onClick={() => actions.insertImage("upload")}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-contrast text-[13px] font-medium text-fg-inverse transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-[15px]"
          >
            <UploadIcon />
            {uploadingImageId ? "Uploading" : "Upload image"}
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => actions.insertImage("url")}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-recessed text-[13px] font-medium text-fg-strong transition-colors hover:bg-tint disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-[15px]"
          >
            <LinkIcon />
            Image from link
          </button>
        </section>
        {mediaItems.length > 0 && (
          <section className="flex flex-col gap-2">
            <h3 className="px-1 text-xs font-medium text-fg-subtle">Video and web</h3>
            <div className={cn("grid gap-2", TILE_LAYOUT.media.grid)}>
              {mediaItems.map((item) => (
                <Tile
                  key={item.id}
                  item={item}
                  previewClass={TILE_LAYOUT.media.preview}
                  showLabel
                  disabled={disabled}
                  onInsert={() => item.insert(actions)}
                />
              ))}
            </div>
          </section>
        )}
        <p className="px-1 text-2xs leading-snug text-fg-muted">
          Media lands on the current slide. Drag the corners to resize.
        </p>
      </PanelBody>
    </>
  );
}
