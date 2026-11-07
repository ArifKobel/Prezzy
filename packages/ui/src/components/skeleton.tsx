import { cn } from "@Prezzy/ui/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-tint-strong/70", className)}
      {...props}
    />
  );
}

export { Skeleton };
