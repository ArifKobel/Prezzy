import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "@Prezzy/ui/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

const fieldControl =
  "w-full min-w-0 rounded-md border border-line bg-surface text-fg transition-[border-color,box-shadow] duration-150 ease-out outline-none placeholder:text-fg-placeholder hover:border-fg-muted/70 focus-visible:border-fg-subtle focus-visible:ring-4 focus-visible:ring-fg/[0.06] disabled:cursor-not-allowed disabled:bg-recessed disabled:text-fg-subtle aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/10";

const inputVariants = cva(fieldControl, {
  variants: {
    size: {
      sm: "h-8 px-2.5 text-sm",
      md: "h-9 px-3 text-sm",
      lg: "h-11 px-3.5 text-base",
    },
  },
  defaultVariants: { size: "md" },
});

type InputProps = Omit<React.ComponentProps<"input">, "size"> & VariantProps<typeof inputVariants>;

function Input({ className, size, type, ...props }: InputProps) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(inputVariants({ size }), className)}
      {...props}
    />
  );
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldControl, "min-h-24 resize-y px-3 py-2 text-sm leading-relaxed", className)}
      {...props}
    />
  );
}

export { Input, Textarea, fieldControl, inputVariants };
