import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "@Prezzy/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Spinner } from "./spinner";

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-transparent font-medium whitespace-nowrap select-none transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:translate-y-px disabled:pointer-events-none disabled:opacity-45 aria-busy:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary: "bg-contrast text-fg-inverse hover:bg-contrast/88",
        secondary:
          "border-line bg-surface text-fg hover:border-fg-muted/60 hover:bg-elevated aria-expanded:bg-tint",
        ghost: "text-fg-subtle hover:bg-tint hover:text-fg aria-expanded:bg-tint aria-expanded:text-fg",
        brand: "bg-brand text-on-brand hover:bg-brand-hover",
        danger: "bg-danger text-white hover:bg-danger/90",
        "danger-soft": "bg-danger-tint text-danger-fg hover:bg-danger/15",
        link: "h-auto px-0 text-fg underline-offset-4 hover:underline",
        outline:
          "border-line bg-surface text-fg hover:border-fg-muted/60 hover:bg-elevated aria-expanded:bg-tint",
      },
      size: {
        xs: "h-7 px-2 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 px-2.5 text-sm [&_svg:not([class*='size-'])]:size-3.5",
        md: "h-9 px-3.5 text-sm",
        lg: "h-11 px-5 text-base",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8 [&_svg:not([class*='size-'])]:size-3.5",
        icon: "size-9",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
  };

function Button({
  className,
  variant,
  size,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      aria-busy={loading || undefined}
      disabled={disabled}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading ? (
        <>
          <span className="invisible inline-flex items-center gap-1.5">{children}</span>
          <span className="absolute inset-0 flex items-center justify-center">
            <Spinner className="size-4" />
          </span>
        </>
      ) : (
        children
      )}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants, type ButtonProps };
