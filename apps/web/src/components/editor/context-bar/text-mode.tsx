import { DropdownMenuSeparator } from "@Prezzy/ui/components/dropdown-menu";
import {
  AlignCenterIcon, AlignLeftIcon, AlignRightIcon, BoldIcon, ItalicIcon, ListIcon, ListOrderedIcon, UnderlineIcon,
} from "lucide-react";
import { type TextAlignValue, useRichText } from "@/components/editor/toolbar";
import { FmtBtn } from "@/components/editor/toolbar/fmt-btn";
import { FontSizeInput } from "@/components/editor/toolbar/font-size-input";
import { ToolbarSelect } from "@/components/editor/toolbar/toolbar-select";
import { FONT_FAMILIES } from "@/lib/editor/tiptap";
import { BarPopover } from "./bar-popover";
import { Divider } from "./bar-primitives";
import { slideVarColor } from "./colors";
import { ArrangeItems, DeleteItem, MoreMenu, OpacitySub } from "./more-menu";
import { ColorPopover } from "./swatch-picker";
import { textSwatches } from "./swatches";
import type { ThemedModeProps } from "./types";

const ALIGN_OPTIONS: Record<TextAlignValue, { icon: typeof AlignLeftIcon; title: string }> = {
  left: { icon: AlignLeftIcon, title: "Align left" },
  center: { icon: AlignCenterIcon, title: "Center" },
  right: { icon: AlignRightIcon, title: "Align right" },
};

const ALIGN_VALUES = ["left", "center", "right"] as const;

export function TextMode({ el, props, theme }: ThemedModeProps) {
  const { state, commands } = useRichText({
    editor: props.editor,
    contentHtml: el.props?.content ?? "",
    onApplyContent: (html) => props.onPersistContent(el.id, html),
  });
  const isHeading = el.type === "heading";
  const shownColor = slideVarColor(state.color, theme) ?? (isHeading ? theme.heading : theme.text);
  const AlignIcon = ALIGN_OPTIONS[state.align].icon;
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
      <ColorPopover
        label="Text color"
        className="px-[7px]"
        swatches={textSwatches(theme, isHeading)}
        current={state.color}
        shown={shownColor}
        onPick={commands.setColor}
      />
      <BarPopover label="Alignment" className="px-[7px] text-fg-subtle" trigger={<AlignIcon className="size-4" />}>
        {(close) => (
          <div className="flex items-center gap-0.5">
            {ALIGN_VALUES.map((value) => {
              const { icon: Icon, title } = ALIGN_OPTIONS[value];
              return (
                <FmtBtn
                  key={value}
                  active={state.align === value}
                  onClick={() => { commands.setAlign(value); close(); }}
                  title={title}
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
