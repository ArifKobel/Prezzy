import { PlayIcon, VideoIcon } from "lucide-react";
import { parseVideoUrl } from "@/lib/video";

const PROVIDER_LABEL = { youtube: "YouTube video", vimeo: "Vimeo video" } as const;

const frameStyle: React.CSSProperties = {
  borderRadius: "var(--slide-radius)",
  backgroundColor: "color-mix(in srgb, var(--slide-text) 6%, var(--slide-bg))",
  containerType: "size",
};

export function VideoElement({ src, live = false }: { src?: string | null; live?: boolean }) {
  const video = parseVideoUrl(src);

  if (!video) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-[4cqh] overflow-hidden p-[6%] text-center" style={frameStyle}>
        <VideoIcon className="[color:var(--slide-muted)]" style={{ width: "min(12cqw, 18cqh)", height: "min(12cqw, 18cqh)" }} strokeWidth={1.5} />
        <span className="leading-snug [color:var(--slide-muted)]" style={{ fontSize: "max(8px, min(4.5cqw, 8cqh))" }}>
          Paste a YouTube or Vimeo link
        </span>
      </div>
    );
  }

  if (live) {
    return (
      <div className="h-full w-full overflow-hidden" style={frameStyle}>
        <iframe
          src={video.embedUrl}
          title={PROVIDER_LABEL[video.provider]}
          className="h-full w-full border-0"
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden" style={frameStyle}>
      {video.thumbnailUrl ? (
        <img
          src={video.thumbnailUrl}
          alt=""
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <span
          className="absolute bottom-[6%] left-[5%] [color:var(--slide-muted)]"
          style={{ fontSize: "max(8px, min(4cqw, 7cqh))" }}
        >
          {PROVIDER_LABEL[video.provider]}
        </span>
      )}
      <span
        className="relative flex items-center justify-center rounded-full shadow-sm"
        style={{
          width: "min(16cqw, 26cqh)",
          height: "min(16cqw, 26cqh)",
          backgroundColor: "color-mix(in srgb, var(--slide-bg) 85%, transparent)",
        }}
      >
        <PlayIcon className="ml-[8%] size-[42%] [color:var(--slide-text)]" fill="currentColor" strokeWidth={0} />
      </span>
    </div>
  );
}
