import { cn } from "@Prezzy/ui/lib/utils";
import type * as React from "react";

function Card({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="card"
      className={cn("flex flex-col gap-4 rounded-2xl bg-recessed p-5 text-fg", className)}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="card-header" className={cn("flex items-center justify-between gap-3", className)} {...props} />
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="card-title"
      className={cn("text-lg font-semibold tracking-tight text-fg-strong", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="card-description" className={cn("text-sm text-fg-subtle", className)} {...props} />;
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("rounded-xl border border-hairline bg-surface px-4", className)}
      {...props}
    />
  );
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("flex items-center gap-2", className)} {...props} />;
}

function Tile({
  className,
  title,
  meta,
  action,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  title: React.ReactNode;
  meta?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div data-slot="tile" className={cn("group/tile flex min-w-0 flex-col gap-2", className)} {...props}>
      <div className="rounded-xl border border-hairline bg-surface p-1.5 shadow-xs transition-shadow duration-200 ease-out group-hover/tile:shadow-md">
        <div className="relative aspect-video overflow-hidden rounded-lg bg-recessed">{children}</div>
      </div>
      <div className="flex items-start gap-2 px-0.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-fg">{title}</p>
          {meta && <p className="truncate text-xs text-fg-subtle">{meta}</p>}
        </div>
        {action}
      </div>
    </div>
  );
}

function Panel({
  className,
  title,
  description,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & { title?: React.ReactNode; description?: React.ReactNode }) {
  return (
    <section data-slot="panel" className={cn("flex flex-col gap-2", className)} {...props}>
      {(title || description) && (
        <div className="flex flex-col gap-0.5 px-0.5">
          {title && <h3 className="text-sm font-semibold text-fg">{title}</h3>}
          {description && <p className="text-xs text-fg-subtle">{description}</p>}
        </div>
      )}
      <div className="divide-y divide-hairline rounded-xl border border-hairline bg-surface shadow-xs">{children}</div>
    </section>
  );
}

function PanelRow({
  className,
  label,
  hint,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "label"> & { label: React.ReactNode; hint?: React.ReactNode }) {
  return (
    <div data-slot="panel-row" className={cn("flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5", className)} {...props}>
      <div className="min-w-0 flex-1 basis-40">
        <p className="text-sm text-fg">{label}</p>
        {hint && <p className="text-xs text-fg-subtle">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Island({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="island" className={cn("island flex items-center gap-1 p-1", className)} {...props} />;
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Tile, Panel, PanelRow, Island };
