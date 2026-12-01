import { GlobeIcon } from "lucide-react";
import type { ReactNode } from "react";
import { SHAPE_TYPES, type ShapeTypeId, shapeClipPath } from "@/components/slide-canvas";
import type { EditorActions } from "@/lib/editor/editor-context";
import { DEFAULT_COUNTDOWN_SECONDS } from "@/lib/countdown";

export type ElementCategory = "audience" | "widgets" | "shapes" | "media" | "text";

export interface RegistryElement {
  id: string;
  label: string;
  category: ElementCategory;
  keywords: string[];
  preview: ReactNode;
  insert: (actions: EditorActions) => void;
  interactive?: boolean;
}

export const CATEGORY_LABELS: Record<ElementCategory, string> = {
  audience: "Audience",
  widgets: "Widgets",
  shapes: "Shapes",
  media: "Media",
  text: "Text",
};

export const CATEGORY_ORDER: ElementCategory[] = ["audience", "widgets", "shapes", "media", "text"];

const SQUARE_SHAPE = { width: 18, height: 32 };

const SHAPE_SIZES: Partial<Record<ShapeTypeId, { width: number; height: number }>> = {
  circle: SQUARE_SHAPE,
  triangle: SQUARE_SHAPE,
  diamond: SQUARE_SHAPE,
  star: SQUARE_SHAPE,
  hexagon: SQUARE_SHAPE,
  pill: { width: 30, height: 14 },
  "arrow-right": { width: 26, height: 22 },
};

const SHAPE_KEYWORDS: Record<ShapeTypeId, string[]> = {
  rectangle: ["square", "box", "block", "card", "background"],
  circle: ["round", "oval", "ellipse", "dot"],
  triangle: ["arrow", "play", "polygon"],
  diamond: ["rhombus", "polygon"],
  star: ["rating", "favourite", "favorite", "highlight"],
  "arrow-right": ["pointer", "direction", "next"],
  hexagon: ["polygon", "honeycomb"],
  pill: ["rounded", "button", "badge", "tag"],
};

const SHAPE_PREVIEW_SIZE: Partial<Record<ShapeTypeId, string>> = {
  rectangle: "h-[26px] w-[34px] rounded-[2px]",
  pill: "h-[18px] w-[38px] rounded-full",
  "arrow-right": "h-[24px] w-[36px]",
};

function ShapePreview({ shapeType }: { shapeType: ShapeTypeId }) {
  return (
    <span
      className={`block bg-fg/20 ${SHAPE_PREVIEW_SIZE[shapeType] ?? "size-[30px]"}`}
      style={{ clipPath: shapeClipPath(shapeType) }}
    />
  );
}

const shapeElements: RegistryElement[] = SHAPE_TYPES.map((shape) => ({
  id: `shape-${shape.id}`,
  label: shape.label,
  category: "shapes",
  keywords: ["shape", ...SHAPE_KEYWORDS[shape.id]],
  preview: <ShapePreview shapeType={shape.id} />,
  insert: (actions) => {
    const size = SHAPE_SIZES[shape.id];
    actions.insertElement("shape", { props: { shapeType: shape.id }, ...size });
  },
}));

const QR_PATTERN = [1, 0, 1, 0, 1, 1, 1, 0, 1];

export const ELEMENT_REGISTRY: RegistryElement[] = [
  {
    id: "join-code",
    label: "Join code",
    category: "audience",
    keywords: ["qr", "qr code", "join", "code", "audience", "phone", "participants"],
    interactive: true,
    preview: (
      <span className="flex items-center gap-2">
        <span className="grid grid-cols-[repeat(3,7px)] gap-0.5 rounded-[3px] bg-surface p-1 ring-1 ring-hairline">
          {QR_PATTERN.map((on, i) => (
            <span key={`qr${i}`} className={`size-[7px] ${on ? "bg-fg/70" : ""}`} />
          ))}
        </span>
        <span className="text-xs font-semibold tracking-[0.06em] text-fg/70">482 913</span>
      </span>
    ),
    insert: (actions) => actions.addElement("qrcode"),
  },
  {
    id: "leaderboard",
    label: "Leaderboard",
    category: "audience",
    keywords: ["ranking", "scores", "quiz", "winners", "top", "points"],
    interactive: true,
    preview: (
      <span className="flex w-[70%] flex-col gap-1">
        {[90, 68, 50].map((w, i) => (
          <span key={w} className="flex items-center gap-[5px]">
            <span className="w-1.5 text-[9px] font-semibold text-fg-muted">{i + 1}</span>
            <span className="h-1.5 rounded-full bg-fg/20" style={{ width: `${w}%` }} />
          </span>
        ))}
      </span>
    ),
    insert: (actions) => actions.addElement("leaderboard"),
  },
  {
    id: "responses",
    label: "Answer count",
    category: "audience",
    keywords: ["answers", "responses", "votes", "count", "counter", "total", "participation", "live", "number"],
    preview: (
      <span className="flex flex-col items-center gap-1">
        <span className="text-xl leading-none font-semibold tabular-nums text-fg/70">128</span>
        <span className="text-[9px] leading-none text-fg-muted">answers</span>
      </span>
    ),
    insert: (actions) => actions.addElement("responses"),
  },
  {
    id: "countdown",
    label: "Countdown",
    category: "widgets",
    keywords: ["timer", "clock", "countdown", "break", "minutes", "time"],
    preview: (
      <span className="flex w-[60%] flex-col items-center gap-1.5">
        <span className="text-lg leading-none font-semibold tabular-nums text-fg/70">1:00</span>
        <span className="h-[2px] w-full rounded-full bg-fg/20">
          <span className="block h-full w-2/3 rounded-full bg-fg/50" />
        </span>
      </span>
    ),
    insert: (actions) => actions.insertElement("countdown", { props: { seconds: DEFAULT_COUNTDOWN_SECONDS } }),
  },
  ...shapeElements,
  {
    id: "image",
    label: "Image",
    category: "media",
    keywords: ["picture", "photo", "upload", "logo", "media"],
    preview: (
      <svg
        width="30"
        height="30"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-fg-muted"
        aria-hidden="true"
      >
        <path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4" />
      </svg>
    ),
    insert: (actions) => actions.addElement("image"),
  },
  {
    id: "video",
    label: "Video",
    category: "media",
    keywords: ["youtube", "vimeo", "embed", "movie", "clip", "film", "media"],
    preview: (
      <svg
        width="30"
        height="30"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-fg-muted"
        aria-hidden="true"
      >
        <path d="M3 6h18v12H3zM10 9.5v5l4.5-2.5z" />
      </svg>
    ),
    insert: (actions) => actions.addElement("video"),
  },
  {
    id: "embed",
    label: "Embed",
    category: "media",
    keywords: ["embed", "website", "web page", "iframe", "link", "url", "miro", "figma", "map", "form", "web"],
    preview: <GlobeIcon className="size-[30px] text-fg-muted" strokeWidth={1.5} aria-hidden="true" />,
    insert: (actions) => actions.addElement("embed"),
  },
  {
    id: "text-heading",
    label: "Add a heading",
    category: "text",
    keywords: ["heading", "title", "headline", "h1"],
    preview: <span className="text-[22px] leading-tight font-bold tracking-[-0.02em]">Add a heading</span>,
    insert: (actions) => actions.addElement("heading"),
  },
  {
    id: "text-subheading",
    label: "Add a subheading",
    category: "text",
    keywords: ["subheading", "subtitle", "h2"],
    preview: <span className="text-base leading-snug font-semibold">Add a subheading</span>,
    insert: (actions) =>
      actions.insertElement("heading", {
        props: { content: '<p><strong><span style="font-size: 28px;">Subheading</span></strong></p>' },
        height: 12,
      }),
  },
  {
    id: "text-body",
    label: "Add body text",
    category: "text",
    keywords: ["body", "paragraph", "text", "copy"],
    preview: <span className="text-xs leading-normal">Add a little bit of body text</span>,
    insert: (actions) => actions.addElement("text"),
  },
];

export function matchesQuery(item: RegistryElement, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [item.label, CATEGORY_LABELS[item.category], ...item.keywords].join(" ").toLowerCase();
  return q.split(/\s+/).every((term) => haystack.includes(term));
}
