import type { SlideElementInput } from "@Prezzy/editor-doc";
import type { ElementProps, ElementType, SlideElement } from "@Prezzy/shared";

export const INTERACTIVE_TYPES: ReadonlySet<ElementType> = new Set<ElementType>([
  "quiz",
  "wordcloud",
  "leaderboard",
  "qrcode",
]);

export type ElementSnapshot = Pick<SlideElement, "type" | "x" | "y" | "width" | "height" | "props">;

export interface ElementDefaults {
  x: number;
  y: number;
  width: number;
  height: number;
  content?: string;
}

export interface InsertOverrides {
  props?: ElementProps;
  width?: number;
  height?: number;
}

export const isInteractiveType = (type: ElementType): boolean => INTERACTIVE_TYPES.has(type);

export const hasInteractive = (elements: readonly Pick<SlideElement, "type">[]): boolean =>
  elements.some((el) => isInteractiveType(el.type));

export function slideHasInteractive(
  elements: readonly Pick<SlideElement, "type" | "slideId">[],
  slideId: string,
): boolean {
  return elements.some((el) => el.slideId === slideId && isInteractiveType(el.type));
}

export function toSnapshot(el: ElementSnapshot): ElementSnapshot {
  return {
    type: el.type,
    x: el.x,
    y: el.y,
    width: el.width,
    height: el.height,
    props: el.props ? { ...el.props } : null,
  };
}

export function planPaste(
  source: readonly ElementSnapshot[],
  slideAlreadyInteractive: boolean,
  offset = 3,
): SlideElementInput[] {
  let blocked = slideAlreadyInteractive;
  const inputs: SlideElementInput[] = [];
  for (const item of source) {
    if (isInteractiveType(item.type)) {
      if (blocked) continue;
      blocked = true;
    }
    inputs.push({
      type: item.type,
      x: Math.min(item.x + offset, 95),
      y: Math.min(item.y + offset, 95),
      width: item.width,
      height: item.height,
      props: item.props ?? undefined,
    });
  }
  return inputs;
}

export function planInsert({
  type,
  defaults,
  overrides,
  slideAlreadyInteractive,
}: {
  type: ElementType;
  defaults: ElementDefaults;
  overrides?: InsertOverrides;
  slideAlreadyInteractive: boolean;
}): SlideElementInput | null {
  if (isInteractiveType(type) && slideAlreadyInteractive) return null;
  const width = overrides?.width ?? defaults.width;
  const height = overrides?.height ?? defaults.height;
  const props: ElementProps = { ...(defaults.content ? { content: defaults.content } : {}), ...overrides?.props };
  return {
    type,
    x: Math.max(0, Math.min(defaults.x, 100 - width)),
    y: Math.max(0, Math.min(defaults.y, 100 - height)),
    width,
    height,
    props: Object.keys(props).length > 0 ? props : undefined,
  };
}

export function cleanContentHtml(html: string): string {
  return html.replace(/(<p>(\s|<br[^>]*>)*<\/p>\s*)+$/, "").trim() || html;
}
