import type { PresentationTheme, ResolvedSlideTheme, Slide, SlideElement } from "@Prezzy/shared";
import { mixHex, resolveSlideTheme } from "@Prezzy/shared/theme";
import type { ElementPatch, ReorderAction } from "@Prezzy/editor-doc";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from "@Prezzy/ui/components/dropdown-menu";
import { Spinner } from "@Prezzy/ui/components/spinner";
import { cn } from "@Prezzy/ui/lib/utils";
import {
  AlignCenterIcon, AlignLeftIcon, AlignRightIcon, ArrowDownIcon, ArrowUpIcon, BlendIcon, BoldIcon,
  CheckIcon, ChevronDownIcon, CopyIcon, EllipsisIcon, FlipHorizontal2Icon, FlipVertical2Icon,
  ImageOffIcon, ItalicIcon, LinkIcon, Link2OffIcon, ListIcon, ListOrderedIcon, PaletteIcon, RotateCcwIcon,
  Trash2Icon, UnderlineIcon, UploadIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ShapeIcon } from "@/components/editor/editor-ui";
import { type TextAlignValue, useRichText } from "@/components/editor/toolbar";
import { parseColorToRgb } from "@/components/editor/toolbar/color-utils";
import { FmtBtn } from "@/components/editor/toolbar/fmt-btn";
import { FontSizeInput } from "@/components/editor/toolbar/font-size-input";
import { ToolbarSelect } from "@/components/editor/toolbar/toolbar-select";
import { SHAPE_TYPES } from "@/components/slide-canvas";
import { useResponses } from "@/lib/api/interact";
import { COUNTDOWN_CHOICES, countdownSeconds, formatCountdown } from "@/lib/countdown";
import type { EditorInstance } from "@/lib/editor/editor-state";
import { FONT_FAMILIES } from "@/lib/editor/tiptap";
import { deckQuestions, isQuestion, sourceIdOf, timerOf } from "@/lib/question";
import { QUIZ_OPTION_LABELS } from "@/lib/quiz-constants";
import { themeColorValue } from "@/lib/theme-tokens";
import { parseVideoUrl } from "@/lib/video";
import { parseEmbedUrl } from "@/lib/embed";
import { useEditorState } from "@/lib/editor/use-editor";

export interface QuestionSteps {
  question: boolean;
  results: boolean;
}

export type QuestionStepStage = "question" | "results";

export interface ContextBarProps {
  theme: PresentationTheme | null | undefined;
  slide: Pick<Slide, "id" | "bg"> | null;
  slideNumber: number;
  selected: SlideElement[];
  editor: EditorInstance | null;
  questionSteps: QuestionSteps;
  uploadingImageId: string | null;
  designOpen: boolean;
  onOpenDesign: () => void;
  onSetSlideBg: (slideId: string, bg: string | null) => void;
  onUpdateProps: (id: string, patch: ElementPatch) => void;
  onPersistContent: (id: string, html: string) => void;
  onToggleQuestionStep: (questionKey: string, stage: QuestionStepStage, enabled: boolean) => void;
  onDuplicate: (el: SlideElement) => void;
  onReorder: (id: string, action: ReorderAction) => void;
  onDelete: (ids: string[]) => void;
  onUploadImage: (id: string) => void;
  onImageFromLink: (id: string, currentSrc?: string) => void;
  className?: string;
}

interface Swatch {
  value: string | null;
  color: string;
  label: string;
}

const HEX = /^#[0-9a-f]{6}$/i;
const TIMER_CHOICES = [0, 10, 20, 30, 45, 60, 90];
const RESPONSE_LIMITS = [1, 2, 3, 5];
const OPACITY_CHOICES = [100, 75, 50, 25];
const CORNER_CHOICES: Array<{ value: string; label: string }> = [
  { value: "theme", label: "Theme" },
  { value: "0", label: "Square" },
  { value: "8", label: "Small" },
  { value: "16", label: "Medium" },
  { value: "32", label: "Large" },
];
const FIT_CHOICES: Array<{ value: string; label: string }> = [
  { value: "cover", label: "Fill frame" },
  { value: "contain", label: "Fit inside" },
  { value: "fill", label: "Stretch" },
];

const timerLabel = (seconds: number) => (seconds === 0 ? "On click" : `After ${seconds} s`);

function toHex(value: string): string | null {
  if (HEX.test(value)) return value.toLowerCase();
  const rgb = parseColorToRgb(value);
  if (!rgb || rgb.some((n) => Number.isNaN(n))) return null;
  return `#${rgb.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}

function sameColor(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return !a && !b;
  const ka = a.trim().toLowerCase();
  const kb = b.trim().toLowerCase();
  if (ka === kb) return true;
  const ha = toHex(ka);
  return ha !== null && ha === toHex(kb);
}

function slideVarColor(value: string | null | undefined, theme: ResolvedSlideTheme): string | undefined {
  if (!value) return undefined;
  const token = /^var\(--slide-([a-z]+)\)$/.exec(value.trim())?.[1];
  if (token) return themeColorValue(token, theme) ?? value;
  return themeColorValue(value, theme) ?? value;
}

function chipClass(active?: boolean) {
  return cn(
    "flex h-[30px] shrink-0 items-center gap-1.5 rounded-[7px] px-[9px] text-xs font-medium text-fg-strong transition-colors hover:bg-tint disabled:pointer-events-none disabled:opacity-40",
    active && "bg-recessed",
  );
}

const iconBtnClass =
  "flex size-[30px] shrink-0 items-center justify-center rounded-[7px] text-fg-subtle transition-colors hover:bg-tint hover:text-fg-strong data-popup-open:bg-tint data-popup-open:text-fg-strong";

function Divider() {
  return <span className="mx-1 h-[18px] w-px shrink-0 bg-hairline" />;
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("shrink-0 px-1 text-xs text-fg-muted", className)}>{children}</span>;
}

function Dot({ color, ringed, className }: { color: string; ringed?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "block size-4 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]",
        ringed && "ring-2 ring-fg-strong ring-offset-2 ring-offset-surface",
        className,
      )}
      style={{ background: color }}
    />
  );
}

function BarPopover({
  label,
  trigger,
  active,
  className,
  children,
}: {
  label: string;
  trigger: React.ReactNode;
  active?: boolean;
  className?: string;
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        title={label}
        aria-label={label}
        aria-expanded={open}
        onMouseDown={(e) => { e.preventDefault(); setOpen((o) => !o); }}
        onClick={(e) => { if (e.detail === 0) setOpen((o) => !o); }}
        className={cn(chipClass(active), open && "bg-tint", className)}
      >
        {trigger}
      </button>
      {open && (
        <div className="absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2 whitespace-normal rounded-lg border border-hairline bg-surface p-2 shadow-md">
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

function CustomColor({ value, onCommit }: { value: string; onCommit: (hex: string) => void }) {
  const [draft, setDraft] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => setDraft(value), [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function commitDraft() {
    const next = draft.trim().startsWith("#") ? draft.trim() : `#${draft.trim()}`;
    if (HEX.test(next)) onCommit(next.toLowerCase());
    else setDraft(value);
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        aria-label="Pick a color"
        value={HEX.test(draft) ? draft : "#000000"}
        onChange={(e) => {
          const hex = e.target.value;
          setDraft(hex);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => onCommit(hex), 150);
        }}
        className="size-7 shrink-0 cursor-pointer rounded-md border border-line bg-transparent p-0.5"
      />
      <input
        type="text"
        aria-label="Hex color"
        value={draft}
        placeholder="#000000"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitDraft}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") { setDraft(value); e.currentTarget.blur(); }
        }}
        className="h-7 w-full min-w-0 rounded-md border border-line bg-surface px-2 font-mono text-xs text-fg outline-none placeholder:text-fg-placeholder focus:border-fg-subtle"
      />
    </div>
  );
}

function SwatchPicker({
  swatches,
  current,
  customFallback,
  onPick,
  close,
}: {
  swatches: Swatch[];
  current: string | null | undefined;
  customFallback: string;
  onPick: (value: string | null) => void;
  close: () => void;
}) {
  const matched = swatches.find((s) => (s.value === null ? !current : sameColor(s.value, current)));
  const isCustom = !!current && !matched;
  const [showCustom, setShowCustom] = useState(isCustom);
  const customValue = isCustom && current ? (toHex(current) ?? customFallback) : customFallback;

  return (
    <div className="flex w-[188px] flex-col gap-2">
      <div className="grid grid-cols-6 gap-1.5">
        {swatches.map((s) => (
          <button
            key={s.label}
            type="button"
            title={s.label}
            aria-label={s.label}
            aria-pressed={s === matched}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => { onPick(s.value); close(); }}
            className="flex size-6 items-center justify-center rounded-full transition-transform hover:scale-110"
          >
            <Dot color={s.color} ringed={s === matched} className="size-5" />
          </button>
        ))}
      </div>
      <button
        type="button"
        aria-expanded={showCustom}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setShowCustom((v) => !v)}
        className={cn(
          "flex h-7 items-center gap-2 rounded-md px-1.5 text-xs text-fg-subtle transition-colors hover:bg-tint hover:text-fg-strong",
          isCustom && "font-medium text-fg-strong",
        )}
      >
        <span
          className="block size-4 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]"
          style={{ background: isCustom ? customValue : "conic-gradient(#f87171, #facc15, #4ade80, #60a5fa, #c084fc, #f87171)" }}
        />
        Custom
        {isCustom && <CheckIcon className="ml-auto size-3.5" />}
      </button>
      {showCustom && <CustomColor value={customValue} onCommit={(hex) => onPick(hex)} />}
    </div>
  );
}

function MoreMenu({ children }: { children: React.ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger type="button" className={iconBtnClass} aria-label="More" title="More">
        <EllipsisIcon className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-48 whitespace-nowrap">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ChoiceMenu({
  label,
  value,
  valueLabel,
  options,
  onChange,
  title,
}: {
  label?: string;
  value: string;
  valueLabel: React.ReactNode;
  options: Array<{ value: string; label: React.ReactNode }>;
  onChange: (value: string) => void;
  title?: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger type="button" title={title} className={cn(chipClass(), "data-popup-open:bg-tint")}>
        {label && <span className="font-normal text-fg-muted">{label}</span>}
        <span className="max-w-36 truncate">{valueLabel}</span>
        <ChevronDownIcon className="size-3 text-fg-muted" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto min-w-36 whitespace-nowrap">
        <DropdownMenuRadioGroup value={value} onValueChange={(next) => onChange(String(next))}>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function OpacitySub({ el, onUpdateProps }: { el: SlideElement; onUpdateProps: ContextBarProps["onUpdateProps"] }) {
  const opacity = el.props?.opacity ?? 100;
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <BlendIcon /> Opacity
        <span className="ml-auto pl-3 text-xs text-fg-muted tabular-nums">{opacity}%</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuRadioGroup
          value={String(opacity)}
          onValueChange={(next) => onUpdateProps(el.id, { opacity: Number(next) })}
        >
          {OPACITY_CHOICES.map((n) => (
            <DropdownMenuRadioItem key={n} value={String(n)} className="tabular-nums">
              {n}%
            </DropdownMenuRadioItem>
          ))}
          {!OPACITY_CHOICES.includes(opacity) && (
            <DropdownMenuRadioItem value={String(opacity)} className="tabular-nums">
              {opacity}%
            </DropdownMenuRadioItem>
          )}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

function ArrangeItems({ el, onReorder, onDuplicate }: {
  el: SlideElement;
  onReorder: ContextBarProps["onReorder"];
  onDuplicate?: ContextBarProps["onDuplicate"];
}) {
  return (
    <>
      {onDuplicate && (
        <DropdownMenuItem onClick={() => onDuplicate(el)}>
          <CopyIcon /> Duplicate
        </DropdownMenuItem>
      )}
      <DropdownMenuItem onClick={() => onReorder(el.id, "forward")}>
        <ArrowUpIcon /> Bring forward
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => onReorder(el.id, "backward")}>
        <ArrowDownIcon /> Send backward
      </DropdownMenuItem>
    </>
  );
}

function FlipItems({ el, onUpdateProps }: { el: SlideElement; onUpdateProps: ContextBarProps["onUpdateProps"] }) {
  return (
    <>
      <DropdownMenuItem onClick={() => onUpdateProps(el.id, { flipX: !(el.props?.flipX ?? false) })}>
        <FlipHorizontal2Icon /> Flip horizontal
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => onUpdateProps(el.id, { flipY: !(el.props?.flipY ?? false) })}>
        <FlipVertical2Icon /> Flip vertical
      </DropdownMenuItem>
    </>
  );
}

function DeleteItem({ el, onDelete }: { el: SlideElement; onDelete: ContextBarProps["onDelete"] }) {
  return (
    <DropdownMenuItem variant="destructive" onClick={() => onDelete([el.id])}>
      <Trash2Icon /> Delete
    </DropdownMenuItem>
  );
}

function slideBgSwatches(t: ResolvedSlideTheme): Swatch[] {
  return [
    { value: null, color: t.bg, label: "Theme background" },
    { value: t.surface, color: t.surface, label: "Surface" },
    { value: mixHex(t.bg, t.accent, 0.12), color: mixHex(t.bg, t.accent, 0.12), label: "Soft accent" },
    { value: mixHex(t.bg, t.accent, 0.3), color: mixHex(t.bg, t.accent, 0.3), label: "Accent tint" },
    { value: t.accent, color: t.accent, label: "Accent" },
    { value: t.text, color: t.text, label: "Contrast" },
  ];
}

function textSwatches(t: ResolvedSlideTheme, heading: boolean): Swatch[] {
  return [
    { value: null, color: heading ? t.heading : t.text, label: "Theme default" },
    { value: "var(--slide-text)", color: t.text, label: "Text" },
    { value: "var(--slide-accent)", color: t.accent, label: "Accent" },
    { value: "var(--slide-muted)", color: t.muted, label: "Muted" },
    { value: "var(--slide-surface)", color: t.surface, label: "Surface" },
    { value: "var(--slide-bg)", color: t.bg, label: "Background" },
  ];
}

function shapeSwatches(t: ResolvedSlideTheme): Swatch[] {
  return [
    { value: null, color: t.surface, label: "Surface" },
    { value: "accent", color: t.accent, label: "Accent" },
    { value: "text", color: t.text, label: "Text" },
    { value: "muted", color: t.muted, label: "Muted" },
    { value: "heading", color: t.heading, label: "Heading" },
    { value: "bg", color: t.bg, label: "Background" },
  ];
}

function accentSwatches(t: ResolvedSlideTheme): Swatch[] {
  const light = mixHex(t.accent, t.bg, 0.45);
  const deep = mixHex(t.accent, t.text, 0.45);
  return [
    { value: null, color: t.accent, label: "Theme accent" },
    { value: light, color: light, label: "Light accent" },
    { value: deep, color: deep, label: "Deep accent" },
    { value: t.text, color: t.text, label: "Text" },
    { value: t.muted, color: t.muted, label: "Muted" },
  ];
}

function qrSwatches(t: ResolvedSlideTheme): Swatch[] {
  return [
    { value: null, color: "#1b1e22", label: "Default" },
    { value: t.text, color: t.text, label: "Text" },
    { value: t.accent, color: t.accent, label: "Accent" },
    { value: t.muted, color: t.muted, label: "Muted" },
  ];
}

function SlideMode({ props, base }: { props: ContextBarProps; base: ResolvedSlideTheme }) {
  const { slide, slideNumber, designOpen, onOpenDesign, onSetSlideBg } = props;
  if (!slide) return null;
  const swatches = slideBgSwatches(base);
  const matched = swatches.find((s) => (s.value === null ? !slide.bg : sameColor(s.value, slide.bg)));
  const isCustom = !!slide.bg && !matched;

  return (
    <>
      <Label className="pl-1.5">Slide {slideNumber}</Label>
      <Divider />
      <Label>Background</Label>
      {swatches.map((s) => (
        <button
          key={s.label}
          type="button"
          title={s.label}
          aria-label={`Background ${s.label}`}
          aria-pressed={s === matched}
          onClick={() => onSetSlideBg(slide.id, s.value)}
          className="flex h-[30px] shrink-0 items-center rounded-[7px] px-[5px] transition-colors hover:bg-tint"
        >
          <Dot color={s.color} ringed={s === matched} />
        </button>
      ))}
      <BarPopover
        label="Custom background"
        active={isCustom}
        className="px-[5px]"
        trigger={
          <span
            className={cn(
              "block size-4 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]",
              isCustom && "ring-2 ring-fg-strong ring-offset-2 ring-offset-surface",
            )}
            style={{ background: isCustom && slide.bg ? slide.bg : "conic-gradient(#f87171, #facc15, #4ade80, #60a5fa, #c084fc, #f87171)" }}
          />
        }
      >
        {() => (
          <div className="flex w-[188px] flex-col gap-2">
            <span className="text-xs font-medium text-fg-subtle">Custom background</span>
            <CustomColor value={(slide.bg && toHex(slide.bg)) || base.bg} onCommit={(hex) => onSetSlideBg(slide.id, hex)} />
          </div>
        )}
      </BarPopover>
      {slide.bg && (
        <button
          type="button"
          title="Reset to theme"
          aria-label="Reset background"
          onClick={() => onSetSlideBg(slide.id, null)}
          className={iconBtnClass}
        >
          <RotateCcwIcon className="size-3.5" />
        </button>
      )}
      <Divider />
      <button
        type="button"
        aria-pressed={designOpen}
        onClick={onOpenDesign}
        className={chipClass(designOpen)}
      >
        <PaletteIcon className="size-[15px]" />
        Design
      </button>
    </>
  );
}

const ALIGN_ICON: Record<TextAlignValue, typeof AlignLeftIcon> = {
  left: AlignLeftIcon,
  center: AlignCenterIcon,
  right: AlignRightIcon,
};

function TextMode({ el, props, theme }: { el: SlideElement; props: ContextBarProps; theme: ResolvedSlideTheme }) {
  const { state, commands } = useRichText({
    editor: props.editor,
    contentHtml: el.props?.content ?? "",
    onApplyContent: (html) => props.onPersistContent(el.id, html),
  });
  const isHeading = el.type === "heading";
  const swatches = textSwatches(theme, isHeading);
  const shownColor = slideVarColor(state.color, theme) ?? (isHeading ? theme.heading : theme.text);
  const AlignIcon = ALIGN_ICON[state.align];
  const fontLabel = FONT_FAMILIES.find((f) => f.value === state.fontFamily)?.label;

  return (
    <>
      <ToolbarSelect
        value={state.fontFamily}
        placeholder={state.fontFamily ? "Mixed" : "Theme font"}
        options={[{ label: "Theme font", value: "" }, ...FONT_FAMILIES]}
        onChange={commands.setFontFamily}
        className="w-32 shrink-0"
        renderOption={(opt) => (
          <span style={{ fontFamily: opt.value || undefined }} className="block py-1.5 text-xs">
            {opt.label}
          </span>
        )}
        renderLabel={(label, value) => (
          <span style={{ fontFamily: value || undefined }}>{fontLabel ?? label}</span>
        )}
        onHover={commands.previewFontFamily}
        onHoverEnd={commands.endFontFamilyPreview}
      />
      <FontSizeInput
        value={state.fontSize}
        onCommit={commands.setFontSize}
        onStep={commands.stepFontSize}
        onBlur={commands.restoreSelection}
      />
      <Divider />
      <FmtBtn active={state.bold} onClick={commands.toggleBold} title="Bold">
        <BoldIcon className="size-4" />
      </FmtBtn>
      <FmtBtn active={state.italic} onClick={commands.toggleItalic} title="Italic">
        <ItalicIcon className="size-4" />
      </FmtBtn>
      <FmtBtn active={state.underline} onClick={commands.toggleUnderline} title="Underline">
        <UnderlineIcon className="size-4" />
      </FmtBtn>
      <Divider />
      <BarPopover label="Text color" className="px-[7px]" trigger={<Dot color={shownColor} />}>
        {(close) => (
          <SwatchPicker
            swatches={swatches}
            current={state.color}
            customFallback={toHex(shownColor) ?? "#000000"}
            onPick={commands.setColor}
            close={close}
          />
        )}
      </BarPopover>
      <BarPopover label="Alignment" className="px-[7px] text-fg-subtle" trigger={<AlignIcon className="size-4" />}>
        {(close) => (
          <div className="flex items-center gap-0.5">
            {(["left", "center", "right"] as const).map((value) => {
              const Icon = ALIGN_ICON[value];
              return (
                <FmtBtn
                  key={value}
                  active={state.align === value}
                  onClick={() => { commands.setAlign(value); close(); }}
                  title={value === "left" ? "Align left" : value === "center" ? "Center" : "Align right"}
                >
                  <Icon className="size-4" />
                </FmtBtn>
              );
            })}
          </div>
        )}
      </BarPopover>
      <BarPopover
        label="Lists"
        active={state.bulletList || state.orderedList}
        className="px-[7px] text-fg-subtle"
        trigger={state.orderedList ? <ListOrderedIcon className="size-4" /> : <ListIcon className="size-4" />}
      >
        {(close) => (
          <div className="flex items-center gap-0.5">
            <FmtBtn active={state.bulletList} onClick={() => { commands.toggleBulletList(); close(); }} title="Bullet list">
              <ListIcon className="size-4" />
            </FmtBtn>
            <FmtBtn active={state.orderedList} onClick={() => { commands.toggleOrderedList(); close(); }} title="Numbered list">
              <ListOrderedIcon className="size-4" />
            </FmtBtn>
          </div>
        )}
      </BarPopover>
      <Divider />
      <MoreMenu>
        <ArrangeItems el={el} onReorder={props.onReorder} onDuplicate={props.onDuplicate} />
        <DropdownMenuSeparator />
        <OpacitySub el={el} onUpdateProps={props.onUpdateProps} />
        <DropdownMenuSeparator />
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}

function StepToggle({ label, on, onToggle }: { label: string; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={cn(
        chipClass(on),
        !on && "font-normal text-fg-muted line-through decoration-fg-muted/50 hover:text-fg-subtle",
      )}
      title={on ? `Skip the ${label.toLowerCase()} slide` : `Add a ${label.toLowerCase()} slide`}
    >
      {on && <CheckIcon className="size-3.5" />}
      {label}
    </button>
  );
}

function QuestionMode({ el, props, theme }: { el: SlideElement; props: ContextBarProps; theme: ResolvedSlideTheme }) {
  const { onUpdateProps, onToggleQuestionStep, questionSteps } = props;
  const key = sourceIdOf(el);
  const isCloud = el.type === "wordcloud";
  const options = el.props?.options ?? [];
  const correct = el.props?.correctOption;
  const isQuiz = !isCloud && correct != null;
  const timer = timerOf(el);
  const timeScoring = el.props?.timeScoring ?? true;
  const maxResponses = el.props?.maxResponses ?? 1;
  const { data: responses } = useResponses(key);
  const votes = responses?.length ?? 0;
  const accent = el.props?.accentColor;
  const change = (patch: ElementPatch) => onUpdateProps(el.id, patch);
  const answerLabel = (i: number) => `${QUIZ_OPTION_LABELS[i] ?? i + 1}  ${options[i] ?? ""}`.trim();

  return (
    <>
      {isCloud ? (
        <Label className="pl-1.5 font-medium text-fg-strong">Word cloud</Label>
      ) : (
        <div className="flex shrink-0 rounded-[7px] bg-recessed p-0.5">
          {(["poll", "quiz"] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              aria-pressed={isQuiz === (kind === "quiz")}
              onClick={() => change({ correctOption: kind === "quiz" ? (correct ?? 0) : null })}
              className={cn(
                "h-[26px] rounded-[5px] px-2.5 text-xs text-fg-subtle transition-colors hover:text-fg-strong",
                isQuiz === (kind === "quiz") && "bg-surface font-medium text-fg-strong shadow-xs",
              )}
            >
              {kind === "poll" ? "Poll" : "Quiz"}
            </button>
          ))}
        </div>
      )}
      <Divider />
      {isQuiz && options.length > 0 && (
        <ChoiceMenu
          label="Answer"
          value={String(correct)}
          valueLabel={answerLabel(correct ?? 0)}
          options={options.map((_, i) => ({ value: String(i), label: answerLabel(i) }))}
          onChange={(value) => change({ correctOption: Number(value) })}
        />
      )}
      <ChoiceMenu
        label="Results"
        value={String(timer)}
        valueLabel={timerLabel(timer)}
        options={TIMER_CHOICES.map((seconds) => ({ value: String(seconds), label: timerLabel(seconds) }))}
        onChange={(value) => change({ timerSeconds: Number(value) })}
      />
      {isQuiz && (
        <button
          type="button"
          aria-pressed={timeScoring}
          title="Faster right answers score more points"
          onClick={() => change({ timeScoring: !timeScoring })}
          className={chipClass()}
        >
          <span className="font-normal text-fg-muted">Speed bonus</span>
          {timeScoring ? "On" : "Off"}
        </button>
      )}
      {isCloud && (
        <ChoiceMenu
          label="Per person"
          title="Answers per person"
          value={String(maxResponses)}
          valueLabel={maxResponses === 1 ? "1 answer" : `${maxResponses} answers`}
          options={RESPONSE_LIMITS.map((n) => ({ value: String(n), label: n === 1 ? "1 answer" : `${n} answers` }))}
          onChange={(value) => change({ maxResponses: Number(value) })}
        />
      )}
      <Divider />
      <Label>Steps</Label>
      {!isCloud && (
        <StepToggle
          label="Question"
          on={questionSteps.question}
          onToggle={() => onToggleQuestionStep(key, "question", !questionSteps.question)}
        />
      )}
      <StepToggle
        label="Results"
        on={questionSteps.results}
        onToggle={() => onToggleQuestionStep(key, "results", !questionSteps.results)}
      />
      <Divider />
      <BarPopover label="Accent color" className="px-[7px]" trigger={<Dot color={accent || theme.accent} />}>
        {(close) => (
          <SwatchPicker
            swatches={accentSwatches(theme)}
            current={accent}
            customFallback={toHex(accent || theme.accent) ?? "#000000"}
            onPick={(value) => change({ accentColor: value })}
            close={close}
          />
        )}
      </BarPopover>
      <Label className="pr-1.5 tabular-nums">{votes} {votes === 1 ? "vote" : "votes"}</Label>
      <MoreMenu>
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}

function CornersMenu({ el, onUpdateProps }: { el: SlideElement; onUpdateProps: ContextBarProps["onUpdateProps"] }) {
  const radius = el.props?.borderRadius;
  const value = radius == null ? "theme" : String(radius);
  const known = CORNER_CHOICES.find((c) => c.value === value);
  const options = known ? CORNER_CHOICES : [...CORNER_CHOICES, { value, label: `${radius} px` }];
  return (
    <ChoiceMenu
      label="Corners"
      value={value}
      valueLabel={known?.label ?? `${radius} px`}
      options={options}
      onChange={(next) => onUpdateProps(el.id, { borderRadius: next === "theme" ? null : Number(next) })}
    />
  );
}

function ImageMode({ el, props }: { el: SlideElement; props: ContextBarProps }) {
  const src = el.props?.src;
  const uploading = props.uploadingImageId === el.id;
  const fit = el.props?.objectFit ?? "cover";

  return (
    <>
      {uploading ? (
        <span className={cn(chipClass(), "text-fg-subtle hover:bg-transparent")}>
          <Spinner className="size-3.5" /> Uploading
        </span>
      ) : (
        <button type="button" onClick={() => props.onUploadImage(el.id)} className={chipClass()}>
          <UploadIcon className="size-3.5" />
          {src ? "Replace" : "Upload"}
        </button>
      )}
      <button type="button" onClick={() => props.onImageFromLink(el.id, src)} className={chipClass()}>
        <LinkIcon className="size-3.5" />
        From link
      </button>
      {src && (
        <>
          <Divider />
          <ChoiceMenu
            label="Fit"
            value={fit}
            valueLabel={FIT_CHOICES.find((f) => f.value === fit)?.label ?? fit}
            options={FIT_CHOICES}
            onChange={(value) => props.onUpdateProps(el.id, { objectFit: value })}
          />
        </>
      )}
      <CornersMenu el={el} onUpdateProps={props.onUpdateProps} />
      <Divider />
      <MoreMenu>
        <ArrangeItems el={el} onReorder={props.onReorder} onDuplicate={props.onDuplicate} />
        <DropdownMenuSeparator />
        <FlipItems el={el} onUpdateProps={props.onUpdateProps} />
        <OpacitySub el={el} onUpdateProps={props.onUpdateProps} />
        <DropdownMenuSeparator />
        {src && (
          <DropdownMenuItem onClick={() => props.onUpdateProps(el.id, { src: "" })}>
            <ImageOffIcon /> Remove image
          </DropdownMenuItem>
        )}
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}

function ShapeMode({ el, props, theme }: { el: SlideElement; props: ContextBarProps; theme: ResolvedSlideTheme }) {
  const shapeType = el.props?.shapeType ?? "rectangle";
  const shapeLabel = SHAPE_TYPES.find((s) => s.id === shapeType)?.label ?? "Shape";
  const color = el.props?.color;
  const shown = themeColorValue(color, theme) ?? theme.surface;

  return (
    <>
      <ChoiceMenu
        value={shapeType}
        valueLabel={
          <span className="flex items-center gap-1.5">
            <ShapeIcon type={shapeType} className="size-3.5" />
            {shapeLabel}
          </span>
        }
        options={SHAPE_TYPES.map((s) => ({
          value: s.id,
          label: (
            <span className="flex items-center gap-2">
              <ShapeIcon type={s.id} className="size-3.5" />
              {s.label}
            </span>
          ),
        }))}
        onChange={(value) => props.onUpdateProps(el.id, { shapeType: value })}
      />
      <Divider />
      <BarPopover label="Fill" trigger={<><span className="font-normal text-fg-muted">Fill</span><Dot color={shown} /></>}>
        {(close) => (
          <SwatchPicker
            swatches={shapeSwatches(theme)}
            current={color}
            customFallback={toHex(shown) ?? "#000000"}
            onPick={(value) => props.onUpdateProps(el.id, { color: value })}
            close={close}
          />
        )}
      </BarPopover>
      {shapeType === "rectangle" && <CornersMenu el={el} onUpdateProps={props.onUpdateProps} />}
      <Divider />
      <MoreMenu>
        <ArrangeItems el={el} onReorder={props.onReorder} onDuplicate={props.onDuplicate} />
        <DropdownMenuSeparator />
        <FlipItems el={el} onUpdateProps={props.onUpdateProps} />
        <OpacitySub el={el} onUpdateProps={props.onUpdateProps} />
        <DropdownMenuSeparator />
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}

function WidgetMode({ el, props, theme }: { el: SlideElement; props: ContextBarProps; theme: ResolvedSlideTheme }) {
  const isQr = el.type === "qrcode";
  const current = isQr ? el.props?.textColor : el.props?.accentColor;
  const swatches = isQr ? qrSwatches(theme) : accentSwatches(theme);
  const shown = current || swatches[0]?.color || theme.accent;

  return (
    <>
      <Label className="pl-1.5 font-medium text-fg-strong">{isQr ? "Join QR code" : "Leaderboard"}</Label>
      <Divider />
      <BarPopover
        label={isQr ? "Code color" : "Accent color"}
        trigger={<><span className="font-normal text-fg-muted">{isQr ? "Color" : "Accent"}</span><Dot color={shown} /></>}
      >
        {(close) => (
          <SwatchPicker
            swatches={swatches}
            current={current}
            customFallback={toHex(shown) ?? "#000000"}
            onPick={(value) => props.onUpdateProps(el.id, isQr ? { textColor: value } : { accentColor: value })}
            close={close}
          />
        )}
      </BarPopover>
      <Divider />
      <MoreMenu>
        <ArrangeItems el={el} onReorder={props.onReorder} />
        <DropdownMenuSeparator />
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}

function CountdownMode({ el, props }: { el: SlideElement; props: ContextBarProps }) {
  const seconds = countdownSeconds(el.props?.seconds);
  const choices = COUNTDOWN_CHOICES.includes(seconds) ? COUNTDOWN_CHOICES : [...COUNTDOWN_CHOICES, seconds].sort((a, b) => a - b);

  return (
    <>
      <Label className="pl-1.5 font-medium text-fg-strong">Countdown</Label>
      <Divider />
      <ChoiceMenu
        label="Duration"
        value={String(seconds)}
        valueLabel={<span className="tabular-nums">{formatCountdown(seconds)}</span>}
        options={choices.map((n) => ({ value: String(n), label: <span className="tabular-nums">{formatCountdown(n)}</span> }))}
        onChange={(value) => props.onUpdateProps(el.id, { seconds: Number(value) })}
      />
      <Divider />
      <MoreMenu>
        <ArrangeItems el={el} onReorder={props.onReorder} onDuplicate={props.onDuplicate} />
        <DropdownMenuSeparator />
        <OpacitySub el={el} onUpdateProps={props.onUpdateProps} />
        <DropdownMenuSeparator />
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}

interface LinkFormCopy {
  label: string;
  placeholder: string;
  hint: string;
  error: string;
}

const VIDEO_LINK_COPY: LinkFormCopy = {
  label: "YouTube or Vimeo link",
  placeholder: "https://youtube.com/watch?v=...",
  hint: "Plays when you present",
  error: "Only YouTube and Vimeo links work",
};

const EMBED_LINK_COPY: LinkFormCopy = {
  label: "Web page link",
  placeholder: "https://example.com",
  hint: "Loads live when you present",
  error: "Use a web link that starts with http or https",
};

function LinkForm({
  value,
  copy,
  normalize,
  onCommit,
  close,
}: {
  value: string;
  copy: LinkFormCopy;
  normalize: (input: string) => string | null;
  onCommit: (src: string) => void;
  close: () => void;
}) {
  const [draft, setDraft] = useState(value);
  const trimmed = draft.trim();
  const normalized = trimmed === "" ? "" : normalize(trimmed);
  const invalid = normalized === null;

  function submit() {
    if (normalized === null) return;
    onCommit(normalized);
    close();
  }

  return (
    <form
      className="flex w-[280px] flex-col gap-2"
      onSubmit={(e) => { e.preventDefault(); submit(); }}
    >
      <input
        type="url"
        autoFocus
        aria-label={copy.label}
        placeholder={copy.placeholder}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") close(); }}
        className="h-8 w-full min-w-0 rounded-md border border-line bg-surface px-2 text-xs text-fg outline-none placeholder:text-fg-placeholder focus:border-fg-subtle"
      />
      <div className="flex items-center justify-between gap-2">
        <span className={cn("text-2xs leading-snug", invalid ? "text-danger-fg" : "text-fg-muted")}>
          {invalid ? copy.error : copy.hint}
        </span>
        <button
          type="submit"
          disabled={invalid}
          className="h-7 shrink-0 rounded-md bg-contrast px-2.5 text-xs font-medium text-fg-inverse transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          Apply
        </button>
      </div>
    </form>
  );
}

function VideoMode({ el, props }: { el: SlideElement; props: ContextBarProps }) {
  const src = el.props?.src ?? "";

  return (
    <>
      <Label className="pl-1.5 font-medium text-fg-strong">Video</Label>
      <Divider />
      <BarPopover label="Video link" trigger={<><LinkIcon className="size-3.5" />Video link</>}>
        {(close) => (
          <LinkForm
            value={src}
            copy={VIDEO_LINK_COPY}
            normalize={(input) => (parseVideoUrl(input) ? input : null)}
            onCommit={(next) => props.onUpdateProps(el.id, { src: next })}
            close={close}
          />
        )}
      </BarPopover>
      <CornersMenu el={el} onUpdateProps={props.onUpdateProps} />
      <Divider />
      <MoreMenu>
        <ArrangeItems el={el} onReorder={props.onReorder} onDuplicate={props.onDuplicate} />
        <DropdownMenuSeparator />
        {src && (
          <DropdownMenuItem onClick={() => props.onUpdateProps(el.id, { src: "" })}>
            <Link2OffIcon /> Remove link
          </DropdownMenuItem>
        )}
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}

function EmbedMode({ el, props }: { el: SlideElement; props: ContextBarProps }) {
  const src = el.props?.src ?? "";

  return (
    <>
      <Label className="pl-1.5 font-medium text-fg-strong">Embed</Label>
      <Divider />
      <BarPopover label="Embed link" trigger={<><LinkIcon className="size-3.5" />Embed link</>}>
        {(close) => (
          <LinkForm
            value={src}
            copy={EMBED_LINK_COPY}
            normalize={(input) => parseEmbedUrl(input)?.url ?? null}
            onCommit={(next) => props.onUpdateProps(el.id, { src: next })}
            close={close}
          />
        )}
      </BarPopover>
      <CornersMenu el={el} onUpdateProps={props.onUpdateProps} />
      <Divider />
      <MoreMenu>
        <ArrangeItems el={el} onReorder={props.onReorder} onDuplicate={props.onDuplicate} />
        <DropdownMenuSeparator />
        {src && (
          <DropdownMenuItem onClick={() => props.onUpdateProps(el.id, { src: "" })}>
            <Link2OffIcon /> Remove link
          </DropdownMenuItem>
        )}
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}

const NEAREST_QUESTION = "nearest";

function ResponsesMode({ el, props }: { el: SlideElement; props: ContextBarProps }) {
  const slides = useEditorState((state) => state.slides);
  const elements = useEditorState((state) => state.elements);
  const questions = useMemo(() => deckQuestions(slides, elements), [slides, elements]);
  const sourceId = el.props?.sourceId;
  const chosen = questions.find((q) => q.key === sourceId);
  const options = [
    { value: NEAREST_QUESTION, label: "Nearest question" },
    ...questions.map((q) => ({ value: q.key, label: <span className="block max-w-72 truncate">{q.label}</span> })),
  ];

  return (
    <>
      <Label className="pl-1.5 font-medium text-fg-strong">Answer count</Label>
      <Divider />
      <ChoiceMenu
        label="Question"
        value={chosen?.key ?? NEAREST_QUESTION}
        valueLabel={chosen?.label ?? "Nearest question"}
        options={options}
        onChange={(value) => props.onUpdateProps(el.id, { sourceId: value === NEAREST_QUESTION ? null : value })}
      />
      <Divider />
      <MoreMenu>
        <ArrangeItems el={el} onReorder={props.onReorder} onDuplicate={props.onDuplicate} />
        <DropdownMenuSeparator />
        <OpacitySub el={el} onUpdateProps={props.onUpdateProps} />
        <DropdownMenuSeparator />
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}

function MultiMode({ props }: { props: ContextBarProps }) {
  const ids = props.selected.map((el) => el.id);
  return (
    <>
      <Label className="pl-1.5 font-medium text-fg-strong tabular-nums">{ids.length} selected</Label>
      <Divider />
      <button
        type="button"
        onClick={() => props.onDelete(ids)}
        className={cn(chipClass(), "text-danger-fg hover:bg-danger-tint")}
      >
        <Trash2Icon className="size-3.5" />
        Delete
      </button>
    </>
  );
}

function BarContent({ props }: { props: ContextBarProps }) {
  const { selected, theme, slide } = props;
  const resolved = resolveSlideTheme(theme, slide?.bg);

  if (selected.length > 1) return <MultiMode props={props} />;
  const el = selected[0];
  if (!el) return <SlideMode props={props} base={resolveSlideTheme(theme)} />;
  if (el.type === "heading" || el.type === "text") return <TextMode key={el.id} el={el} props={props} theme={resolved} />;
  if (isQuestion(el)) return <QuestionMode key={el.id} el={el} props={props} theme={resolved} />;
  if (el.type === "image") return <ImageMode key={el.id} el={el} props={props} />;
  if (el.type === "shape") return <ShapeMode key={el.id} el={el} props={props} theme={resolved} />;
  if (el.type === "leaderboard" || el.type === "qrcode") return <WidgetMode key={el.id} el={el} props={props} theme={resolved} />;
  if (el.type === "countdown") return <CountdownMode key={el.id} el={el} props={props} />;
  if (el.type === "video") return <VideoMode key={el.id} el={el} props={props} />;
  if (el.type === "embed") return <EmbedMode key={el.id} el={el} props={props} />;
  if (el.type === "responses") return <ResponsesMode key={el.id} el={el} props={props} />;
  return (
    <MoreMenu>
      <DeleteItem el={el} onDelete={props.onDelete} />
    </MoreMenu>
  );
}

export function ContextBar(props: ContextBarProps) {
  if (!props.slide && props.selected.length === 0) return null;
  return (
    <div
      role="toolbar"
      aria-label="Selection options"
      className={cn(
        "flex h-11 items-center gap-0.5 whitespace-nowrap rounded-[10px] border border-hairline bg-surface px-1.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]",
        props.className,
      )}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <BarContent props={props} />
    </div>
  );
}
