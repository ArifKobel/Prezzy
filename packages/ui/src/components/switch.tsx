"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "@Prezzy/ui/lib/utils";

function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer inline-flex h-5 w-8.5 shrink-0 items-center rounded-full bg-line p-0.5 transition-colors duration-150 ease-out outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 data-checked:bg-contrast",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="block size-4 rounded-full bg-surface shadow-sm transition-transform duration-200 ease-out data-checked:translate-x-3.5 dark:bg-fg dark:data-checked:bg-fg-inverse"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
