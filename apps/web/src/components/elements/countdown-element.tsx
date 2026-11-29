import { useEffect, useState } from "react";
import { countdownSeconds, formatCountdown } from "@/lib/countdown";

function useRemaining(seconds: number, running: boolean): number {
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(startedAt);
  const done = running && now - startedAt >= seconds * 1000;

  useEffect(() => {
    if (!running || done) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [running, done]);

  if (!running) return seconds;
  return Math.max(0, seconds - (now - startedAt) / 1000);
}

export function CountdownElement({ seconds, running = false }: { seconds?: number | null; running?: boolean }) {
  const total = countdownSeconds(seconds);
  const remaining = useRemaining(total, running);
  const finished = remaining <= 0;

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-[6cqh] overflow-hidden"
      style={{ containerType: "size" }}
    >
      <span
        className="leading-none font-semibold tracking-tight tabular-nums [font-family:var(--slide-font-heading)] transition-colors"
        style={{
          fontSize: "min(30cqw, 62cqh)",
          color: finished ? "var(--slide-muted)" : "var(--slide-text)",
        }}
      >
        {formatCountdown(remaining)}
      </span>
      <div
        className="w-[70%] overflow-hidden rounded-full"
        style={{ height: "max(2px, 2.5cqh)", backgroundColor: "color-mix(in srgb, var(--slide-muted) 25%, transparent)" }}
      >
        <div
          className="h-full rounded-full transition-[width] duration-200 ease-linear [background-color:var(--slide-accent)]"
          style={{ width: `${(remaining / total) * 100}%` }}
        />
      </div>
    </div>
  );
}
