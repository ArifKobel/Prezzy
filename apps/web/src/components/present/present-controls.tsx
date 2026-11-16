import { cn } from "@Prezzy/ui/lib/utils";
import { ArrowLeftIcon, ArrowRightIcon, MaximizeIcon, MinimizeIcon, UsersIcon, XIcon } from "lucide-react";

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex size-9 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-25 [&_svg]:size-4"
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="mx-1 h-5 w-px bg-white/10" />;
}

export function PresentControls({
  visible,
  slideIndex,
  totalSlides,
  stageLabel,
  joinCode,
  participantCount,
  isFirst,
  isLast,
  isFullscreen,
  onExit,
  onPrev,
  onNext,
  onToggleFullscreen,
}: {
  visible: boolean;
  slideIndex: number;
  totalSlides: number;
  stageLabel: string | null;
  joinCode: string | null;
  participantCount: number;
  isFirst: boolean;
  isLast: boolean;
  isFullscreen: boolean;
  onExit: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleFullscreen: () => void;
}) {
  return (
    <>
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 h-0.5 bg-white/10 transition-opacity duration-300",
          visible ? "opacity-100" : "opacity-0",
        )}
      >
        <div
          className="h-full bg-white/70 transition-[width] duration-500 ease-out"
          style={{ width: `${((slideIndex + 1) / Math.max(totalSlides, 1)) * 100}%` }}
        />
      </div>
      <div
        className={cn(
          "absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-xl bg-black/75 p-1 text-sm text-white shadow-lg backdrop-blur transition-[opacity,translate] duration-300",
          visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <IconButton label="Exit (Esc)" onClick={onExit}>
          <XIcon />
        </IconButton>
        <Divider />
        <IconButton label="Previous" onClick={onPrev} disabled={isFirst}>
          <ArrowLeftIcon />
        </IconButton>
        <span className="min-w-14 text-center text-xs text-white/70 tabular-nums">
          {slideIndex + 1} / {totalSlides}
        </span>
        <IconButton label="Next" onClick={onNext} disabled={isLast}>
          <ArrowRightIcon />
        </IconButton>
        {stageLabel && (
          <>
            <Divider />
            <span className="px-2 text-xs text-white/70">{stageLabel}</span>
          </>
        )}
        <Divider />
        <div className="flex h-9 items-center gap-3 px-3">
          <span className="text-xs text-white/50">
            Join <span className="font-semibold tracking-wide text-white">{joinCode ?? "------"}</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs text-white/60">
            <UsersIcon className="size-3.5" />
            <span className="tabular-nums">{participantCount}</span>
          </span>
        </div>
        <Divider />
        <IconButton label={isFullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"} onClick={onToggleFullscreen}>
          {isFullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
        </IconButton>
      </div>
    </>
  );
}
