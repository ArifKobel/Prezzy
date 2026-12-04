import { useEffect, useRef, useState } from "react";
import { HEX } from "./colors";

export function CustomColor({ value, onCommit }: { value: string; onCommit: (hex: string) => void }) {
  const [draft, setDraft] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => setDraft(value), [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function commitDraft() {
    const next = draft.trim().startsWith("#") ? draft.trim() : `#${draft.trim()}`;
    if (HEX.test(next)) onCommit(next.toLowerCase());
    else setDraft(value);
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        aria-label="Pick a color"
        value={HEX.test(draft) ? draft : "#000000"}
        onChange={(e) => {
          const hex = e.target.value;
          setDraft(hex);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => onCommit(hex), 150);
        }}
        className="size-7 shrink-0 cursor-pointer rounded-md border border-line bg-transparent p-0.5"
      />
      <input
        type="text"
        aria-label="Hex color"
        value={draft}
        placeholder="#000000"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitDraft}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") { setDraft(value); e.currentTarget.blur(); }
        }}
        className="h-7 w-full min-w-0 rounded-md border border-line bg-surface px-2 font-mono text-xs text-fg outline-none placeholder:text-fg-placeholder focus:border-fg-subtle"
      />
    </div>
  );
}
