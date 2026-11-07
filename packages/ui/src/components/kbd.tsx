import { cn } from "@Prezzy/ui/lib/utils";
import type * as React from "react";

function Kbd({
  className,
  keys,
  children,
  ...props
}: React.ComponentProps<"kbd"> & { keys?: React.ReactNode[] }) {
  const list = keys ?? [children];
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex h-5 shrink-0 items-stretch overflow-hidden rounded-xs border border-line bg-surface font-sans text-2xs font-medium text-fg-subtle",
        className,
      )}
      {...props}
    >
      {list.map((key, i) => (
        <span
          key={typeof key === "string" ? key : i}
          className="flex min-w-5 items-center justify-center px-1.5 not-first:border-l not-first:border-line [&_svg]:size-3"
        >
          {key}
        </span>
      ))}
    </kbd>
  );
}

export { Kbd };
