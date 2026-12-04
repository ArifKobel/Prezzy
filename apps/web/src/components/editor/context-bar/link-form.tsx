import { cn } from "@Prezzy/ui/lib/utils";
import { useState } from "react";

export interface LinkFormCopy {
  label: string;
  placeholder: string;
  hint: string;
  error: string;
}

interface LinkFormProps {
  value: string;
  copy: LinkFormCopy;
  normalize: (input: string) => string | null;
  onCommit: (src: string) => void;
  close: () => void;
}

export function LinkForm({ value, copy, normalize, onCommit, close }: LinkFormProps) {
  const [draft, setDraft] = useState(value);
  const trimmed = draft.trim();
  const normalized = trimmed === "" ? "" : normalize(trimmed);
  const invalid = normalized === null;

  function submit() {
    if (normalized === null) return;
    onCommit(normalized);
    close();
  }

  return (
    <form
      className="flex w-[280px] flex-col gap-2"
      onSubmit={(e) => { e.preventDefault(); submit(); }}
    >
      <input
        type="text"
        inputMode="url"
        autoFocus
        aria-label={copy.label}
        placeholder={copy.placeholder}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") close(); }}
        className="h-8 w-full min-w-0 rounded-md border border-line bg-surface px-2 text-xs text-fg outline-none placeholder:text-fg-placeholder focus:border-fg-subtle"
      />
      <div className="flex items-center justify-between gap-2">
        <span className={cn("text-2xs leading-snug", invalid ? "text-danger-fg" : "text-fg-muted")}>
          {invalid ? copy.error : copy.hint}
        </span>
        <button
          type="submit"
          disabled={invalid}
          className="h-7 shrink-0 rounded-md bg-contrast px-2.5 text-xs font-medium text-fg-inverse transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          Apply
        </button>
      </div>
    </form>
  );
}
