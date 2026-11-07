import { cn } from "@Prezzy/ui/lib/utils";
import { CheckIcon, CircleAlertIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import type * as React from "react";

const toneIcons = {
  neutral: null,
  info: InfoIcon,
  success: CheckIcon,
  warning: TriangleAlertIcon,
  danger: CircleAlertIcon,
} as const;

const shell =
  "inline-flex h-6 shrink-0 items-stretch overflow-hidden rounded-sm border border-line bg-surface text-xs whitespace-nowrap";

type BadgeProps = React.ComponentProps<"span"> & {
  tone?: keyof typeof toneIcons;
  icon?: React.ReactNode;
  value?: React.ReactNode;
  live?: boolean;
};

function Badge({ className, tone = "neutral", icon, value, live = false, children, ...props }: BadgeProps) {
  if (live) {
    return (
      <span
        data-slot="badge"
        className={cn(
          "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-sm bg-brand px-2 text-xs font-semibold whitespace-nowrap text-on-brand",
          className,
        )}
        {...props}
      >
        <span className="relative flex size-1.5">
          <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-70" />
          <span className="relative size-1.5 rounded-full bg-current" />
        </span>
        {children ?? "Live"}
      </span>
    );
  }

  const DefaultIcon = toneIcons[tone];
  const lead = icon ?? (DefaultIcon ? <DefaultIcon /> : null);

  if (value !== undefined) {
    return (
      <span data-slot="badge" className={cn(shell, className)} {...props}>
        <span className="flex items-center gap-1.5 px-2 text-fg-subtle [&_svg]:size-3">
          {lead}
          {children}
        </span>
        <span className="flex items-center border-l border-line bg-recessed px-2 font-medium text-fg tabular-nums">
          {value}
        </span>
      </span>
    );
  }

  return (
    <span data-slot="badge" className={cn(shell, className)} {...props}>
      {lead && (
        <span className="flex w-6 items-center justify-center border-r border-line bg-recessed text-fg-subtle [&_svg]:size-3">
          {lead}
        </span>
      )}
      <span className="flex items-center px-2 font-medium text-fg">{children}</span>
    </span>
  );
}

export { Badge };
