import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import { cn } from "@Prezzy/ui/lib/utils";

const sizes = {
  sm: "size-6 text-2xs",
  md: "size-7 text-xs",
  lg: "size-9 text-sm",
} as const;

function Avatar({
  className,
  size = "md",
  name,
  src,
  color,
  ...props
}: AvatarPrimitive.Root.Props & {
  size?: keyof typeof sizes;
  name: string;
  src?: string;
  color?: string;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-contrast font-semibold text-fg-inverse ring-2 ring-surface select-none",
        sizes[size],
        className,
      )}
      style={color ? { backgroundColor: color } : undefined}
      {...props}
    >
      {src && <AvatarPrimitive.Image src={src} alt={name} className="size-full object-cover" />}
      <AvatarPrimitive.Fallback>{initials}</AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="avatar-group" className={cn("flex items-center -space-x-1", className)} {...props} />;
}

export { Avatar, AvatarGroup };
