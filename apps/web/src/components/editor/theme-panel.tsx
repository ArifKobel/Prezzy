import type { PresentationTheme, SlideThemeTokens } from "@Prezzy/shared";
import {
  SLIDE_THEME_PRESETS,
  legacyThemeTokens,
  resolveSlideTheme,
} from "@Prezzy/shared/theme";
import { ChevronLeft as ChevronLeftIcon, Palette } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@Prezzy/ui/components/button";

import { FONT_FAMILIES } from "@/lib/editor/tiptap";

export type ThemePatch = { [K in keyof PresentationTheme]?: PresentationTheme[K] | null };

const LEGACY_NULLS: ThemePatch = {
  primaryColor: null,
  secondaryColor: null,
  backgroundColor: null,
  surfaceColor: null,
  textColor: null,
  headingFont: null,
  bodyFont: null,
};

function explicitTokens(theme?: PresentationTheme | null): SlideThemeTokens {
  if (!theme) return {};
  return { ...legacyThemeTokens(theme), ...theme.overrides };
}

function ThemeColorRow({ label, value, fallback, onChange }: {
  label: string; value?: string; fallback: string; onChange: (v: string | undefined) => void;
}) {
  const [localColor, setLocalColor] = useState(value || fallback);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setLocalColor(value || fallback);
  }, [value, fallback]);

  const handleColorInput = (v: string) => {
    setLocalColor(v);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => onChange(v), 300);
  };

  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={localColor}
        onChange={(e) => handleColorInput(e.target.value)}
        className="size-7 cursor-pointer rounded-md border border-line bg-transparent p-0.5"
      />
      <div className="flex-1">
        <label className="text-2xs font-medium text-fg-subtle">{label}</label>
        <input
          type="text"
          value={value || ""}
          placeholder={fallback}
          onChange={(e) => onChange(e.target.value || undefined)}
          onKeyDown={(e) => e.stopPropagation()}
          className="h-7 w-full rounded-md border border-line bg-surface px-2 font-mono text-xs text-fg outline-none placeholder:text-fg-placeholder hover:border-fg-muted/70 focus:border-fg-subtle"
        />
      </div>
    </div>
  );
}

function ThemeFontRow({ label, value, onChange }: {
  label: string; value?: string; onChange: (v: string | undefined) => void;
}) {
  const allOptions = [{ label: "Default", value: "" }, ...FONT_FAMILIES];
  return (
    <div>
      <label className="mb-1 block text-2xs font-medium text-fg-subtle">{label}</label>
      <select
        value={value || ""}
        onChange={(e) => onChange(e.target.value || undefined)}
        className="h-8 w-full rounded-md border border-line bg-surface px-2 text-xs text-fg outline-none hover:border-fg-muted/70 focus:border-fg-subtle"
        style={{ fontFamily: value || undefined }}
      >
        {allOptions.map((f) => (
          <option key={f.value} value={f.value} style={{ fontFamily: f.value || undefined }}>
            {f.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function PresetCard({ id, label, active, onSelect }: {
  id: string; label: string; active: boolean; onSelect: () => void;
}) {
  const t = resolveSlideTheme({ base: id });
  return (
    <button
      onClick={onSelect}
      className={`group flex flex-col gap-1 text-left ${active ? "" : "opacity-90 hover:opacity-100"}`}
    >
      <div
        className={`aspect-video w-full overflow-hidden rounded-md border p-2 transition-shadow ${
          active ? "border-fg-strong ring-1 ring-fg-strong" : "border-hairline group-hover:shadow-sm"
        }`}
        style={{ backgroundColor: t.bg }}
      >
        <p className="text-2xs font-bold leading-tight" style={{ color: t.heading, fontFamily: t.fontHeading }}>
          Aa
        </p>
        <p className="mt-0.5 text-[6px] leading-snug" style={{ color: t.muted, fontFamily: t.fontBody }}>
          The quick brown fox
        </p>
        <div className="mt-1.5 h-1 w-6" style={{ backgroundColor: t.accent }} />
      </div>
      <span className={`text-xs ${active ? "font-medium text-fg-strong" : "text-fg-subtle"}`}>
        {label}
      </span>
    </button>
  );
}

export function ThemePanel({ theme, onUpdate, onClose }: {
  theme?: PresentationTheme | null;
  onUpdate: (t: ThemePatch) => void;
  onClose: () => void;
}) {
  const tokens = explicitTokens(theme);
  const resolved = resolveSlideTheme(theme);
  const activeBase = theme?.base ?? (Object.keys(tokens).length === 0 ? "clean" : null);
  const hasCustomizations = Object.keys(tokens).length > 0;

  function setToken<K extends keyof SlideThemeTokens>(key: K, value: SlideThemeTokens[K] | undefined) {
    const next = { ...tokens };
    if (value === undefined) delete next[key];
    else next[key] = value;
    onUpdate({ base: theme?.base ?? null, overrides: next, ...LEGACY_NULLS });
  }

  return (
    <>
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-hairline px-3">
        <Button variant="ghost" size="icon-xs" onClick={onClose} aria-label="Back">
          <ChevronLeftIcon className="size-3.5" />
        </Button>
        <Palette className="size-3.5 text-fg-subtle" />
        <span className="text-sm font-medium text-fg-strong">Theme</span>
      </div>

      <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-4">
        <section>
          <p className="mb-2 text-xs font-medium text-fg-subtle">Presets</p>
          <div className="grid grid-cols-2 gap-2.5">
            {SLIDE_THEME_PRESETS.map((p) => (
              <PresetCard
                key={p.id}
                id={p.id}
                label={p.label}
                active={activeBase === p.id && !hasCustomizations}
                onSelect={() => onUpdate({ base: p.id, overrides: null, ...LEGACY_NULLS })}
              />
            ))}
          </div>
        </section>

        <section>
          <p className="mb-2 text-xs font-medium text-fg-subtle">Customize</p>
          <div className="flex flex-col gap-2.5">
            <ThemeColorRow label="Background" value={tokens.bg} fallback={resolved.bg} onChange={(v) => setToken("bg", v)} />
            <ThemeColorRow label="Text" value={tokens.text} fallback={resolved.text} onChange={(v) => setToken("text", v)} />
            <ThemeColorRow label="Accent" value={tokens.accent} fallback={resolved.accent} onChange={(v) => setToken("accent", v)} />
            <ThemeColorRow label="Surface" value={tokens.surface} fallback={resolved.surface} onChange={(v) => setToken("surface", v)} />
          </div>
        </section>

        <section>
          <p className="mb-2 text-xs font-medium text-fg-subtle">Typography</p>
          <div className="flex flex-col gap-2.5">
            <ThemeFontRow label="Heading font" value={tokens.fontHeading} onChange={(v) => setToken("fontHeading", v)} />
            <ThemeFontRow label="Body font" value={tokens.fontBody} onChange={(v) => setToken("fontBody", v)} />
          </div>
        </section>

        {hasCustomizations && (
          <button
            onClick={() => onUpdate({ base: theme?.base ?? "clean", overrides: null, ...LEGACY_NULLS })}
            className="self-start text-xs font-medium text-fg-subtle transition-colors hover:text-fg"
          >
            Reset customizations
          </button>
        )}
      </div>
    </>
  );
}
