import type { useEditor } from "@tiptap/react";
import { useEffect, useState } from "react";
import {HEADING_PRESETS, applyToContentHtml, parseUniformStyle,
} from "@/lib/editor/tiptap";
import {
  useEnterEditForSelection, useSavedSelection,
  getRefreshFakeSelRects, getSavedSelection,
  setPendingCommandFn, setSavedSelection,
} from "@/lib/editor/editor-state";

type TextEditor = NonNullable<ReturnType<typeof useEditor>>;

export type TextAlignValue = "left" | "center" | "right";

export interface RichTextState {
  fontFamily: string;
  fontSize: string;
  preset: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  color: string | null;
  align: TextAlignValue;
  bulletList: boolean;
  orderedList: boolean;
}

export interface RichTextCommands {
  exec: (fn: (ed: TextEditor) => void) => void;
  setFontFamily: (value: string) => void;
  previewFontFamily: (value: string) => void;
  endFontFamilyPreview: () => void;
  setFontSize: (value: string) => void;
  stepFontSize: (delta: number) => void;
  restoreSelection: () => void;
  setPreset: (value: string) => void;
  toggleBold: () => void;
  toggleItalic: () => void;
  toggleUnderline: () => void;
  toggleStrike: () => void;
  setColor: (color: string | null) => void;
  setAlign: (align: TextAlignValue) => void;
  toggleBulletList: () => void;
  toggleOrderedList: () => void;
}

export function useRichText({ editor, contentHtml = "", onApplyContent }: {
  editor: ReturnType<typeof useEditor> | null;
  contentHtml?: string;
  onApplyContent?: (html: string) => void;
}): { state: RichTextState; commands: RichTextCommands } {
  const [, forceUpdate] = useState(0);
  const savedSel = useSavedSelection();
  const enterEdit = useEnterEditForSelection();

  useEffect(() => {
    if (!editor) return;
    const handler = () => forceUpdate((n) => n + 1);
    editor.on("transaction", handler);
    editor.on("selectionUpdate", handler);
    return () => { editor.off("transaction", handler); editor.off("selectionUpdate", handler); };
  }, [editor]);

  function applyWhole(fn: (ed: TextEditor) => void) {
    if (onApplyContent) {
      onApplyContent(applyToContentHtml(contentHtml, fn as (ed: unknown) => void));
      return;
    }
    if (enterEdit) {
      setPendingCommandFn((ed) => { ed.commands.selectAll(); fn(ed); });
      enterEdit();
    }
  }

  function htmlHas(...needles: string[]) {
    return needles.some((n) => contentHtml.includes(n));
  }

  function exec(fn: (ed: TextEditor) => void) {
    const sel = getSavedSelection();
    if (editor) {
      if (sel) {
        editor.chain().focus().setTextSelection({ from: sel.from, to: sel.to }).run();
        setSavedSelection(null);
      }
      fn(editor);
    } else {
      applyWhole(fn);
    }
  }

  function applyMarkDirect(ed: TextEditor, from: number, to: number, attrs: Record<string, string | null>) {
    if (from === to) return;
    const tr = ed.state.tr;
    ed.state.doc.nodesBetween(from, to, (node, pos) => {
      if (!node.isText) return;
      const existing = node.marks.find((m) => m.type.name === "textStyle");
      const mark = ed.schema.marks.textStyle.create({ ...(existing?.attrs ?? {}), ...attrs });
      tr.addMark(Math.max(pos, from), Math.min(pos + node.nodeSize, to), mark);
    });
    ed.view.dispatch(tr);
    requestAnimationFrame(() => getRefreshFakeSelRects()?.());
  }

  function selectionFontSize(): string {
    if (!editor) return parseUniformStyle(contentHtml, "font-size").replace("px", "");
    const { from, to } = savedSel ?? editor.state.selection;
    if (from === to) return (editor.getAttributes("textStyle").fontSize ?? "").replace("px", "");
    const sizes = new Set<string>();
    editor.state.doc.nodesBetween(from, to, (node) => {
      if (!node.isText) return;
      const mark = node.marks.find((m) => m.type.name === "textStyle");
      sizes.add(mark?.attrs.fontSize?.replace("px", "") ?? "");
    });
    return sizes.size === 1 ? [...sizes][0] : "";
  }

  const fontFamily: string = editor
    ? (editor.getAttributes("textStyle").fontFamily ?? "")
    : parseUniformStyle(contentHtml, "font-family");

  const bold = editor
    ? editor.isActive("bold")
    : htmlHas("<strong", "font-weight: bold", "font-weight:bold");

  const rawFontSize = editor
    ? (editor.getAttributes("textStyle").fontSize ?? "")
    : parseUniformStyle(contentHtml, "font-size");

  const align: TextAlignValue = editor
    ? (editor.isActive({ textAlign: "center" }) ? "center" : editor.isActive({ textAlign: "right" }) ? "right" : "left")
    : (htmlHas("text-align: center") ? "center" : htmlHas("text-align: right") ? "right" : "left");

  const state: RichTextState = {
    fontFamily,
    fontSize: selectionFontSize(),
    preset: HEADING_PRESETS.find((p) => p.fontSize === rawFontSize && p.bold === bold)?.value ?? "custom",
    bold,
    italic: editor ? editor.isActive("italic") : htmlHas("<em", "font-style: italic"),
    underline: editor ? editor.isActive("underline") : htmlHas("<u>", "<u ", "text-decoration: underline"),
    strike: editor ? editor.isActive("strike") : htmlHas("<s>", "<s ", "line-through"),
    color: (editor ? editor.getAttributes("textStyle").color : parseUniformStyle(contentHtml, "color")) || null,
    align,
    bulletList: editor ? editor.isActive("bulletList") : htmlHas("<ul"),
    orderedList: editor ? editor.isActive("orderedList") : htmlHas("<ol"),
  };

  function stepFontSize(delta: number) {
    const clampSize = (cur: number) => Math.max(1, Math.min(400, cur + delta));
    if (!editor) {
      const cur = parseInt(parseUniformStyle(contentHtml, "font-size").replace("px", "") || "14", 10);
      applyWhole((ed) => { ed.chain().setFontSize(`${clampSize(cur)}px`).run(); });
      return;
    }
    const { from, to } = getSavedSelection() ?? editor.state.selection;
    if (from === to) {
      const cur = parseInt(editor.getAttributes("textStyle").fontSize ?? "14", 10);
      editor.chain().setFontSize(`${clampSize(cur)}px`).run();
      return;
    }
    const tr = editor.state.tr;
    editor.state.doc.nodesBetween(from, to, (node, pos) => {
      if (!node.isText) return;
      const existing = node.marks.find((m) => m.type.name === "textStyle");
      const cur = parseInt(existing?.attrs.fontSize?.replace("px", "") ?? "14", 10);
      const mark = editor.schema.marks.textStyle.create({ ...(existing?.attrs ?? {}), fontSize: `${clampSize(cur)}px` });
      tr.addMark(Math.max(pos, from), Math.min(pos + node.nodeSize, to), mark);
    });
    editor.view.dispatch(tr);
    requestAnimationFrame(() => getRefreshFakeSelRects()?.());
  }

  const commands: RichTextCommands = {
    exec,
    setFontFamily: (value) => exec((e) => {
      if (value) e.chain().setFontFamily(value).run();
      else e.chain().unsetFontFamily().run();
    }),
    previewFontFamily: (value) => {
      if (!editor) return;
      if (value) editor.chain().setFontFamily(value).run();
      else editor.chain().unsetFontFamily().run();
    },
    endFontFamilyPreview: () => {
      if (!editor) return;
      if (fontFamily) editor.chain().setFontFamily(fontFamily).run();
      else editor.chain().unsetFontFamily().run();
    },
    setFontSize: (value) => {
      const size = `${value}px`;
      if (editor) {
        const sel = getSavedSelection() ?? editor.state.selection;
        if (sel.from !== sel.to) applyMarkDirect(editor, sel.from, sel.to, { fontSize: size });
        else editor.chain().setFontSize(size).run();
      } else {
        applyWhole((ed) => { ed.chain().setFontSize(size).run(); });
      }
    },
    stepFontSize,
    restoreSelection: () => {
      const sel = getSavedSelection();
      if (editor && sel) {
        editor.chain().focus().setTextSelection({ from: sel.from, to: sel.to }).run();
        setSavedSelection(null);
      }
    },
    setPreset: (value) => exec((e) => {
      const preset = HEADING_PRESETS.find((p) => p.value === value);
      if (!preset) return;
      let c = e.chain();
      c = preset.fontSize ? c.setFontSize(preset.fontSize) : c.unsetFontSize();
      c = preset.bold ? c.setMark("bold") : c.unsetMark("bold");
      c.run();
    }),
    toggleBold: () => exec((e) => e.chain().toggleBold().run()),
    toggleItalic: () => exec((e) => e.chain().toggleItalic().run()),
    toggleUnderline: () => exec((e) => e.chain().toggleUnderline().run()),
    toggleStrike: () => exec((e) => e.chain().toggleStrike().run()),
    setColor: (color) => exec((e) => {
      if (color) e.chain().setColor(color).run();
      else e.chain().unsetColor().run();
    }),
    setAlign: (value) => exec((e) => e.chain().setTextAlign(value).run()),
    toggleBulletList: () => exec((e) => e.chain().toggleBulletList().run()),
    toggleOrderedList: () => exec((e) => e.chain().toggleOrderedList().run()),
  };

  return { state, commands };
}
