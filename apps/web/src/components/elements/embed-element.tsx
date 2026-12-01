import { GlobeIcon } from "lucide-react";
import { parseEmbedUrl } from "@/lib/embed";

const frameStyle: React.CSSProperties = {
  borderRadius: "var(--slide-radius)",
  backgroundColor: "color-mix(in srgb, var(--slide-text) 6%, var(--slide-bg))",
  containerType: "size",
};

export function EmbedElement({ src, live = false }: { src?: string | null; live?: boolean }) {
  const embed = parseEmbedUrl(src);

  if (embed && live) {
    return (
      <div className="h-full w-full overflow-hidden" style={frameStyle}>
        <iframe
          src={embed.url}
          title={embed.host}
          className="h-full w-full border-0"
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-presentation"
          allow="fullscreen"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-[4cqh] overflow-hidden p-[6%] text-center"
      style={frameStyle}
    >
      <GlobeIcon
        className="shrink-0 [color:var(--slide-muted)]"
        style={{ width: "min(12cqw, 18cqh)", height: "min(12cqw, 18cqh)" }}
        strokeWidth={1.5}
      />
      <span
        className={embed ? "max-w-full truncate leading-snug [color:var(--slide-text)]" : "leading-snug [color:var(--slide-muted)]"}
        style={{ fontSize: "max(8px, min(4.5cqw, 8cqh))" }}
      >
        {embed ? embed.host : "Paste a link to embed"}
      </span>
    </div>
  );
}
