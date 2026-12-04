import { cn } from "@Prezzy/ui/lib/utils";
import { Trash2Icon } from "lucide-react";
import { Divider, ModeTitle, chipClass } from "./bar-primitives";
import type { ContextBarProps } from "./types";

export function MultiMode({ props }: { props: ContextBarProps }) {
  const ids = props.selected.map((el) => el.id);
  return (
    <>
      <ModeTitle className="tabular-nums">{ids.length} selected</ModeTitle>
      <Divider />
      <button
        type="button"
        onClick={() => props.onDelete(ids)}
        className={cn(chipClass(), "text-danger-fg hover:bg-danger-tint")}
      >
        <Trash2Icon className="size-3.5" />
        Delete
      </button>
    </>
  );
}
