import { cn } from "@Prezzy/ui/lib/utils";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import type * as React from "react";

const tones = {
  info: { icon: InfoIcon, color: "text-info" },
  success: { icon: CircleCheckIcon, color: "text-success" },
  warning: { icon: TriangleAlertIcon, color: "text-warning" },
  danger: { icon: CircleAlertIcon, color: "text-danger" },
  neutral: { icon: InfoIcon, color: "text-fg-muted" },
} as const;

function Banner({
  className,
  tone = "info",
  title,
  action,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  tone?: keyof typeof tones;
  title?: React.ReactNode;
  action?: React.ReactNode;
}) {
  const { icon: Icon, color } = tones[tone];
  return (
    <div
      data-slot="banner"
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-lg border border-hairline bg-surface px-4 py-3 text-sm shadow-xs",
        className,
      )}
      {...props}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", color)} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {title && <p className="font-medium text-fg">{title}</p>}
        {children && <div className={title ? "text-fg-subtle" : "text-fg"}>{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
}

export { Banner };
