import type {
  ElementProps,
  LeaderboardEntry,
  PresentationTheme,
  ResolvedSlideTheme,
  SlideElement,
} from "@Prezzy/shared";
import { resolveSlideTheme } from "@Prezzy/shared/theme";
import { cn } from "@Prezzy/ui/lib/utils";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { resolveElementStyle } from "@/lib/quiz-constants";
import { themeColorVar } from "@/lib/theme-tokens";
import { TextElement } from "@/components/elements/text-element";
import { ImageElement } from "@/components/elements/image-element";
import { ShapeElement } from "@/components/elements/shape-element";
import { QuestionElement } from "@/components/elements/question-element";
import { type AnswerSource, answerSourceOf, sourceIdOf } from "@/lib/question";
import { LeaderboardElement } from "@/components/elements/leaderboard-element";
import { QRCodeElement } from "@/components/elements/qr-code-element";
import { CountdownElement } from "@/components/elements/countdown-element";
import { VideoElement } from "@/components/elements/video-element";
import { ResponsesElement } from "@/components/elements/responses-element";
import { EmbedElement } from "@/components/elements/embed-element";

export { QuestionElement, LeaderboardElement, QRCodeElement, CountdownElement, VideoElement, ResponsesElement, EmbedElement };

export const DESIGN_W = 960;
export const DESIGN_H = 540;

const LIST_CLS = "[&_ul]:list-disc [&_ul]:list-inside [&_ol]:list-decimal [&_ol]:list-inside [&_li]:pl-0.5 [&_li>p]:inline";

export const HEADING_CLS =
  "h-full w-full overflow-hidden max-w-none leading-snug [font-family:var(--slide-font-heading)] [color:var(--slide-heading)] " +
  `[--element-font-size:20px] [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-bold [&_p]:[font-size:var(--element-font-size)] ${LIST_CLS}`;

export const TEXT_CLS =
  "h-full w-full overflow-hidden max-w-none leading-normal [font-family:var(--slide-font-body)] [color:var(--slide-text)] " +
  `[--element-font-size:14px] [&_p]:[font-size:var(--element-font-size)] ${LIST_CLS}`;

const SCALED_TYPES = new Set(["quiz", "wordcloud", "leaderboard", "qrcode"]);

const useFitEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function interactiveFontSize(el: Pick<SlideElement, "type" | "width" | "height">): number | undefined {
  if (!SCALED_TYPES.has(el.type)) return undefined;
  const w = (el.width / 100) * DESIGN_W;
  const h = (el.height / 100) * DESIGN_H;
  return Math.max(8, Math.min(w / 54, h / 25));
}

export function slideThemeStyle(t: ResolvedSlideTheme): React.CSSProperties {
  return {
    backgroundColor: t.bg,
    color: t.text,
    fontFamily: t.fontBody,
    "--slide-bg": t.bg,
    "--slide-surface": t.surface,
    "--slide-text": t.text,
    "--slide-muted": t.muted,
    "--slide-heading": t.heading,
    "--slide-accent": t.accent,
    "--slide-font-heading": t.fontHeading,
    "--slide-font-body": t.fontBody,
    "--slide-radius": `${t.radius}px`,
  } as React.CSSProperties;
}

export const SHAPE_TYPES = [
  { id: "rectangle", label: "Rectangle" },
  { id: "circle", label: "Circle" },
  { id: "triangle", label: "Triangle" },
  { id: "diamond", label: "Diamond" },
  { id: "star", label: "Star" },
  { id: "arrow-right", label: "Arrow" },
  { id: "hexagon", label: "Hexagon" },
  { id: "pill", label: "Pill" },
] as const;

export type ShapeTypeId = (typeof SHAPE_TYPES)[number]["id"];

export function shapeClipPath(shapeType: string): string | undefined {
  switch (shapeType) {
    case "circle":
      return "ellipse(50% 50% at 50% 50%)";
    case "triangle":
      return "polygon(50% 0%, 0% 100%, 100% 100%)";
    case "diamond":
      return "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)";
    case "star":
      return "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)";
    case "arrow-right":
      return "polygon(0% 20%, 60% 20%, 60% 0%, 100% 50%, 60% 100%, 60% 80%, 0% 80%)";
    case "hexagon":
      return "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)";
    case "pill":
      return undefined;
    default:
      return undefined;
  }
}

export function elementTransform(props?: ElementProps | null): string | undefined {
  const parts: string[] = [];
  const rotation = props?.rotation ?? 0;
  const flipX = props?.flipX ?? false;
  const flipY = props?.flipY ?? false;
  if (rotation) parts.push(`rotate(${rotation}deg)`);
  if (flipX) parts.push("scaleX(-1)");
  if (flipY) parts.push("scaleY(-1)");
  return parts.length > 0 ? parts.join(" ") : undefined;
}

export type { LeaderboardEntry, SlideElement };

export interface ElementResponses {
  [elementId: string]: Array<{ value: string; participantId: string }>;
}

interface SlideCanvasProps {
  elements: SlideElement[];
  className?: string;
  showPlaceholders?: boolean;
  scaleToFit?: boolean;
  responses?: ElementResponses;
  leaderboard?: LeaderboardEntry[];
  presentationId?: string;
  joinCode?: string | null;
  openedAt?: number | null;
  theme?: PresentationTheme | null;
  slideBg?: string | null;
  live?: boolean;
  answerSources?: Record<string, AnswerSource | null>;
}

export function SlideCanvas({
  elements,
  className,
  showPlaceholders = false,
  scaleToFit = false,
  responses,
  leaderboard,
  presentationId,
  joinCode,
  openedAt,
  theme,
  slideBg,
  live = false,
  answerSources,
}: SlideCanvasProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState<number | null>(null);
  const resolved = useMemo(() => resolveSlideTheme(theme, slideBg), [theme, slideBg]);

  useFitEffect(() => {
    if (!scaleToFit) return;
    const el = outerRef.current;
    if (!el) return;
    const apply = (width: number, height: number) =>
      setFitScale(Math.min(width / DESIGN_W, height / DESIGN_H));
    const rect = el.getBoundingClientRect();
    apply(rect.width, rect.height);
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      apply(width, height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [scaleToFit]);

  const sorted = useMemo(
    () => [...elements].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0)),
    [elements],
  );

  const answerSourceFor = (el: SlideElement): AnswerSource | null =>
    answerSources ? (answerSources[el.id] ?? null) : answerSourceOf(el, [{ id: el.slideId }], elements);

  const inner = (
    <>
      {sorted.map((el) => {
        const content = el.props?.content ?? "";
        const isHeading = el.type === "heading";
        const isText = el.type === "text";
        const transform = elementTransform(el.props);
        const answerSource = el.type === "responses" ? answerSourceFor(el) : undefined;

        return (
          <div
            key={el.id}
            data-slide-element-id={el.id}
            data-slide-element-type={el.type}
            className="absolute"
            style={{
              left: `${el.x}%`,
              top: `${el.y}%`,
              width: `${el.width}%`,
              ...((isHeading || isText) && el.props?.heightFitted !== true
                ? { minHeight: `${el.height}%` }
                : { height: `${el.height}%` }),
              zIndex: el.zIndex ?? 0,
              transform,
              fontSize: interactiveFontSize(el),
            }}
          >
            {(isHeading || isText) && (
              <TextElement
                isHeading={isHeading}
                content={content}
                props={el.props}
                showPlaceholder={showPlaceholders}
              />
            )}

            {el.type === "image" && (el.props?.src || !live) && (
              <ImageElement
                src={el.props?.src}
                objectFit={el.props?.objectFit}
                borderRadius={el.props?.borderRadius}
                opacity={el.props?.opacity}
              />
            )}

            {el.type === "shape" && (
              <ShapeElement
                shapeType={el.props?.shapeType}
                color={themeColorVar(el.props?.color)}
                borderRadius={el.props?.borderRadius}
                opacity={el.props?.opacity}
              />
            )}

            {(el.type === "quiz" || el.type === "wordcloud") && (
              <QuestionElement
                el={el}
                theme={resolved}
                responses={responses?.[sourceIdOf(el)]}
                showPlaceholder={showPlaceholders}
                joinCode={joinCode}
                openedAt={openedAt}
              />
            )}

            {el.type === "leaderboard" && (
              <LeaderboardElement leaderboard={leaderboard} showPlaceholder={showPlaceholders} style={resolveElementStyle(el.props, resolved)} />
            )}

            {el.type === "qrcode" && (
              <QRCodeElement presentationId={presentationId} joinCode={joinCode} showPlaceholder={showPlaceholders} style={resolveElementStyle(el.props, resolved)} />
            )}

            {el.type === "countdown" && <CountdownElement seconds={el.props?.seconds} running={live} />}

            {el.type === "video" && <VideoElement src={el.props?.src} live={live} />}

            {answerSource !== undefined && (
              <ResponsesElement
                count={answerSource ? (responses?.[answerSource.key]?.length ?? 0) : 0}
                cloud={answerSource?.cloud}
              />
            )}

            {el.type === "embed" && <EmbedElement src={el.props?.src} live={live} />}
          </div>
        );
      })}
    </>
  );

  const themeVars = useMemo(() => slideThemeStyle(resolved), [resolved]);

  if (!scaleToFit) {
    return (
      <div className={cn("relative h-full w-full overflow-hidden text-left", className)} style={themeVars}>
        {inner}
      </div>
    );
  }

  return (
    <div ref={outerRef} className={cn("flex items-center justify-center overflow-hidden text-left", className)}>
      <div
        className="relative"
        style={{
          width: DESIGN_W,
          height: DESIGN_H,
          transform: `scale(${fitScale ?? 1})`,
          transformOrigin: "center",
          visibility: fitScale === null ? "hidden" : undefined,
          flexShrink: 0,
          ...themeVars,
        }}
      >
        {inner}
      </div>
    </div>
  );
}
