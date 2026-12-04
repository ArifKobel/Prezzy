import { resolveSlideTheme } from "@Prezzy/shared/theme";
import { cn } from "@Prezzy/ui/lib/utils";
import { CountdownMode } from "./countdown-mode";
import { EmbedMode } from "./embed-mode";
import { ImageMode } from "./image-mode";
import { LeaderboardMode } from "./leaderboard-mode";
import { resolveBarMode } from "./mode";
import { DeleteItem, MoreMenu } from "./more-menu";
import { MultiMode } from "./multi-mode";
import { QrCodeMode } from "./qrcode-mode";
import { QuestionMode } from "./question-mode";
import { ResponsesMode } from "./responses-mode";
import { ShapeMode } from "./shape-mode";
import { SlideMode } from "./slide-mode";
import { TextMode } from "./text-mode";
import type { ContextBarProps } from "./types";
import { VideoMode } from "./video-mode";

export type { ContextBarProps, QuestionStepStage, QuestionSteps } from "./types";

function BarContent({ props }: { props: ContextBarProps }) {
  const { selected, theme, slide } = props;
  const mode = resolveBarMode(selected);
  if (mode === "multi") return <MultiMode props={props} />;
  const el = selected[0];
  if (mode === "slide" || !el) return <SlideMode props={props} base={resolveSlideTheme(theme)} />;

  const resolved = resolveSlideTheme(theme, slide?.bg);
  const modeProps = { el, props };
  const themedProps = { ...modeProps, theme: resolved };
  switch (mode) {
    case "text":
      return <TextMode key={el.id} {...themedProps} />;
    case "question":
      return <QuestionMode key={el.id} {...themedProps} />;
    case "image":
      return <ImageMode key={el.id} {...modeProps} />;
    case "shape":
      return <ShapeMode key={el.id} {...themedProps} />;
    case "qrcode":
      return <QrCodeMode key={el.id} {...themedProps} />;
    case "leaderboard":
      return <LeaderboardMode key={el.id} {...themedProps} />;
    case "countdown":
      return <CountdownMode key={el.id} {...modeProps} />;
    case "video":
      return <VideoMode key={el.id} {...modeProps} />;
    case "embed":
      return <EmbedMode key={el.id} {...modeProps} />;
    case "responses":
      return <ResponsesMode key={el.id} {...modeProps} />;
    default:
      return (
        <MoreMenu>
          <DeleteItem el={el} onDelete={props.onDelete} />
        </MoreMenu>
      );
  }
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
