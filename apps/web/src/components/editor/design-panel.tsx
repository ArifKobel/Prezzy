import type { PresentationTheme, SlideThemeTokens } from "@Prezzy/shared";
import {
  SLIDE_THEME_PRESETS,
  legacyThemeTokens,
  mixHex,
  resolveSlideTheme,
} from "@Prezzy/shared/theme";
import { cn } from "@Prezzy/ui/lib/utils";
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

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

type Palette = { bg: string; text: string; accent: string };

const PALETTES: Record<string, Palette[]> = {
  clean: [
    { bg: "#ffffff", text: "#1c1d20", accent: "#3b5bdb" },
    { bg: "#f7f9fc", text: "#1d3557", accent: "#e63946" },
    { bg: "#fdf6ff", text: "#3d2c8d", accent: "#916bbf" },
    { bg: "#fff8ec", text: "#2a5d34", accent: "#d9822b" },
  ],
  ink: [
    { bg: "#17181c", text: "#f4f2ec", accent: "#e8734a" },
    { bg: "#0f2a3d", text: "#eaf4f8", accent: "#5cc8e6" },
    { bg: "#1a1625", text: "#f3eefc", accent: "#c5f82a" },
    { bg: "#10201a", text: "#ecf5ef", accent: "#7fd1a3" },
  ],
  editorial: [
    { bg: "#fffcf5", text: "#221f1a", accent: "#1f513f" },
    { bg: "#f6f1e7", text: "#2b2621", accent: "#b4532a" },
    { bg: "#f8f4ee", text: "#1f2a44", accent: "#8c2f39" },
    { bg: "#fbf7f0", text: "#2d2a26", accent: "#5a4fcf" },
  ],
  bold: [
    { bg: "#ffffff", text: "#0d0d0d", accent: "#ff4d00" },
    { bg: "#ffffff", text: "#0d0d0d", accent: "#1e40ff" },
    { bg: "#0d0d0d", text: "#ffffff", accent: "#c5f82a" },
    { bg: "#fff4d6", text: "#111111", accent: "#e0218a" },
  ],
  slate: [
    { bg: "#eef1f4", text: "#1f2937", accent: "#0f766e" },
    { bg: "#eef2f7", text: "#1e293b", accent: "#4f46e5" },
    { bg: "#f3f1ee", text: "#292524", accent: "#b45309" },
    { bg: "#e9f0ec", text: "#1c2a23", accent: "#2f855a" },
  ],
};

type FontPairing = { id: string; label: string; heading: string; body: string; bodyLabel: string; description: string };

const FONT_PAIRINGS: FontPairing[] = [
  {
    id: "inter",
    label: "Inter",
    heading: "'Inter Variable', sans-serif",
    body: "'Inter Variable', sans-serif",
    bodyLabel: "Inter",
    description: "Clean, neutral",
  },
  {
    id: "space-grotesk",
    label: "Space Grotesk",
    heading: "'Space Grotesk Variable', sans-serif",
    body: "'Inter Variable', sans-serif",
    bodyLabel: "Inter",
    description: "Technical, confident",
  },
  {
    id: "playfair",
    label: "Playfair",
    heading: "'Playfair Display Variable', serif",
    body: "'Bitter Variable', serif",
    bodyLabel: "Bitter",
    description: "Warm, editorial",
  },
  {
    id: "bebas",
    label: "Bebas Neue",
    heading: "'Bebas Neue', sans-serif",
    body: "'Archivo Variable', sans-serif",
    bodyLabel: "Archivo",
    description: "Loud, poster-like",
  },
  {
    id: "sora",
    label: "Sora",
    heading: "'Sora Variable', sans-serif",
    body: "'Inter Variable', sans-serif",
    bodyLabel: "Inter",
    description: "Calm, modern",
  },
];

const CORNERS = [
  { id: "sharp", label: "Sharp", radius: 0 },
  { id: "soft", label: "Soft", radius: 8 },
  { id: "round", label: "Round", radius: 20 },
] as const;

function cornerFor(radius: number): (typeof CORNERS)[number]["id"] {
  if (radius <= 2) return "sharp";
  if (radius <= 13) return "soft";
  return "round";
}

function sameColor(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

function sameFont(a: string, b: string): boolean {
  return a.replace(/\s+/g, "").toLowerCase() === b.replace(/\s+/g, "").toLowerCase();
}

function explicitTokens(theme?: PresentationTheme | null): SlideThemeTokens {
  if (!theme) return {};
  return { ...legacyThemeTokens(theme), ...theme.overrides };
}

function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-2 flex items-baseline justify-between">
      <h3 className="text-xs font-semibold text-fg-strong">{title}</h3>
      {action}
    </div>
  );
}

function TemplateCard({ id, label, active, onSelect }: {
  id: string;
  label: string;
  active: boolean;
  onSelect: () => void;
}) {
  const t = resolveSlideTheme({ base: id });
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={cn(
        "overflow-hidden rounded-lg text-left transition-shadow",
        active ? "ring-2 ring-fg-strong" : "ring-1 ring-hairline hover:ring-line",
      )}
    >
      <div
        className="flex aspect-video flex-col justify-center gap-1 px-[11px] py-2.5"
        style={{ backgroundColor: t.bg }}
      >
        <span
          className="truncate text-xs font-bold leading-tight tracking-[-0.02em]"
          style={{ color: t.heading, fontFamily: t.fontHeading }}
        >
          Slides that talk back
        </span>
        <span className="h-[3px] w-3/5 rounded-[2px] opacity-25" style={{ backgroundColor: t.text }} />
        <span className="mt-[3px] h-[3px] w-1/4 rounded-[2px]" style={{ backgroundColor: t.accent }} />
      </div>
      <div className="flex items-center justify-between px-2 py-1.5 text-xs font-medium text-fg-strong">
        {label}
        {active && <CheckIcon className="size-3.5" />}
      </div>
    </button>
  );
}

function CustomColorRow({ label, value, onChange }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [local, setLocal] = useState(value);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  const commit = (v: string, delay: number) => {
    setLocal(v);
    clearTimeout(debounceRef.current);
    if (!/^#[0-9a-f]{6}$/i.test(v)) return;
    debounceRef.current = setTimeout(() => onChange(v), delay);
  };

  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={/^#[0-9a-f]{6}$/i.test(local) ? local : value}
        onChange={(e) => commit(e.target.value, 300)}
        aria-label={label}
        className="size-7 shrink-0 cursor-pointer rounded-md border border-line bg-transparent p-0.5"
      />
      <span className="w-[72px] shrink-0 text-xs text-fg-subtle">{label}</span>
      <input
        type="text"
        value={local}
        onChange={(e) => commit(e.target.value, 300)}
        onKeyDown={(e) => e.stopPropagation()}
        spellCheck={false}
        className="h-7 min-w-0 flex-1 rounded-md border border-line bg-surface px-2 font-mono text-xs text-fg outline-none hover:border-fg-muted/70 focus:border-fg-subtle"
      />
    </div>
  );
}

export function DesignPanel({ theme, onUpdate, onClose, className }: {
  theme: PresentationTheme | null | undefined;
  onUpdate: (t: ThemePatch) => void;
  onClose: () => void;
  className?: string;
}) {
  const [customOpen, setCustomOpen] = useState(false);
  const tokens = explicitTokens(theme);
  const resolved = resolveSlideTheme(theme);
  const presetIds = SLIDE_THEME_PRESETS.map((p) => p.id);
  const activeBase = theme?.base && presetIds.includes(theme.base) ? theme.base : "clean";
  const palettes = PALETTES[activeBase] ?? PALETTES.clean ?? [];

  const activePaletteIndex = palettes.findIndex(
    (p) => sameColor(p.bg, resolved.bg) && sameColor(p.text, resolved.text) && sameColor(p.accent, resolved.accent),
  );
  const activeFontId = FONT_PAIRINGS.find(
    (f) => sameFont(f.heading, resolved.fontHeading) && sameFont(f.body, resolved.fontBody),
  )?.id;
  const activeCorner = cornerFor(resolved.radius);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  function applyOverrides(next: SlideThemeTokens) {
    onUpdate({ base: activeBase, overrides: next, ...LEGACY_NULLS });
  }

  function selectTemplate(id: string) {
    onUpdate({ base: id, overrides: null, ...LEGACY_NULLS });
  }

  function selectPalette(index: number) {
    const p = palettes[index];
    if (!p) return;
    const { surface: _surface, muted: _muted, heading: _heading, ...rest } = tokens;
    applyOverrides({ ...rest, bg: p.bg, text: p.text, accent: p.accent });
  }

  function shuffle() {
    if (palettes.length === 0) return;
    selectPalette((activePaletteIndex + 1) % palettes.length);
  }

  function selectFont(f: FontPairing) {
    applyOverrides({ ...tokens, fontHeading: f.heading, fontBody: f.body });
  }

  function selectCorner(radius: number) {
    applyOverrides({ ...tokens, radius });
  }

  function setColor(key: "bg" | "text" | "accent" | "surface", value: string) {
    applyOverrides({ ...tokens, [key]: value });
  }

  return (
    <div
      role="dialog"
      aria-label="Design"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className={cn(
        "flex w-[300px] flex-col overflow-hidden rounded-[10px] border border-hairline bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.04)]",
        className,
      )}
    >
      <div className="flex shrink-0 items-start justify-between gap-2 px-3 pt-3 pb-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-sm font-semibold text-fg-strong">Design</h2>
          <p className="text-xs text-fg-muted">Applies to every slide in this deck</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close design panel"
          className="flex size-7 items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-tint hover:text-fg"
        >
          <XIcon className="size-4" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pt-1 pb-3.5">
        <section>
          <SectionHeader title="Templates" />
          <div className="grid grid-cols-2 gap-2 p-0.5">
            {SLIDE_THEME_PRESETS.map((p) => (
              <TemplateCard
                key={p.id}
                id={p.id}
                label={p.label}
                active={activeBase === p.id}
                onSelect={() => selectTemplate(p.id)}
              />
            ))}
          </div>
        </section>

        <section>
          <SectionHeader
            title="Colours"
            action={
              <button
                type="button"
                onClick={shuffle}
                className="text-xs text-fg-muted transition-colors hover:text-fg"
              >
                Shuffle
              </button>
            }
          />
          <div className="flex flex-col gap-1.5 p-0.5">
            {palettes.map((p, i) => {
              const swatches = [p.bg, mixHex(p.bg, p.text, 0.06), p.accent, p.text];
              const active = i === activePaletteIndex;
              return (
                <button
                  type="button"
                  key={`${p.bg}${p.text}${p.accent}`}
                  onClick={() => selectPalette(i)}
                  aria-pressed={active}
                  aria-label={`Palette ${i + 1}`}
                  className={cn(
                    "flex gap-1.5 rounded-lg p-2 transition-shadow",
                    active ? "ring-2 ring-fg-strong" : "ring-1 ring-hairline hover:ring-line",
                  )}
                >
                  {swatches.map((c, j) => (
                    <span
                      key={`${j}${c}`}
                      className="h-[22px] flex-1 rounded-[5px] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setCustomOpen((v) => !v)}
            aria-expanded={customOpen}
            className="mt-2 flex items-center gap-1 text-xs text-fg-muted transition-colors hover:text-fg"
          >
            <ChevronDownIcon className={cn("size-3.5 transition-transform", !customOpen && "-rotate-90")} />
            Custom
          </button>
          {customOpen && (
            <div className="mt-2 flex flex-col gap-2">
              <CustomColorRow label="Background" value={resolved.bg} onChange={(v) => setColor("bg", v)} />
              <CustomColorRow label="Text" value={resolved.text} onChange={(v) => setColor("text", v)} />
              <CustomColorRow label="Accent" value={resolved.accent} onChange={(v) => setColor("accent", v)} />
              <CustomColorRow label="Surface" value={resolved.surface} onChange={(v) => setColor("surface", v)} />
            </div>
          )}
        </section>

        <section>
          <SectionHeader title="Fonts" />
          <div className="flex flex-col gap-1.5 p-0.5">
            {FONT_PAIRINGS.map((f) => {
              const active = f.id === activeFontId;
              return (
                <button
                  type="button"
                  key={f.id}
                  onClick={() => selectFont(f)}
                  aria-pressed={active}
                  className={cn(
                    "flex flex-col gap-0.5 rounded-lg p-2.5 text-left transition-shadow",
                    active ? "ring-2 ring-fg-strong" : "ring-1 ring-hairline hover:ring-line",
                  )}
                >
                  <span className="text-base font-bold leading-tight text-fg-strong" style={{ fontFamily: f.heading }}>
                    Aa {f.label}
                  </span>
                  <span className="text-2xs text-fg-muted">
                    {f.description}, body in {f.bodyLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <SectionHeader title="Corners" />
          <div className="flex w-max rounded-[7px] bg-recessed p-0.5">
            {CORNERS.map((c) => {
              const active = c.id === activeCorner;
              return (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => selectCorner(c.radius)}
                  aria-pressed={active}
                  className={cn(
                    "flex h-[26px] items-center rounded-[5px] px-2.5 text-xs transition-colors",
                    active
                      ? "bg-surface font-medium text-fg-strong shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                      : "text-fg-subtle hover:text-fg",
                  )}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
