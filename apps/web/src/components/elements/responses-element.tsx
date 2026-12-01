export function ResponsesElement({ count = 0, cloud = false }: { count?: number; cloud?: boolean }) {
  const noun = cloud ? (count === 1 ? "word" : "words") : count === 1 ? "answer" : "answers";

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-[3cqh] overflow-hidden text-center"
      style={{ containerType: "size" }}
    >
      <span
        className="leading-none font-semibold tracking-tight tabular-nums [font-family:var(--slide-font-heading)] [color:var(--slide-text)]"
        style={{ fontSize: "min(34cqw, 60cqh)" }}
      >
        {count}
      </span>
      <span className="flex items-center gap-[0.5em] leading-none [color:var(--slide-muted)]" style={{ fontSize: "max(8px, min(6cqw, 11cqh))" }}>
        <span aria-hidden="true" className="block size-[0.5em] rounded-full [background-color:var(--slide-accent)]" />
        {noun}
      </span>
    </div>
  );
}
