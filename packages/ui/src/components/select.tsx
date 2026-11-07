"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import { cn } from "@Prezzy/ui/lib/utils";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import { fieldControl } from "./input";

const Select = SelectPrimitive.Root;

function SelectTrigger({
  className,
  placeholder,
  ...props
}: SelectPrimitive.Trigger.Props & { placeholder?: string }) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        fieldControl,
        "flex h-9 items-center justify-between gap-2 px-3 text-left text-sm data-popup-open:border-fg-subtle data-popup-open:ring-4 data-popup-open:ring-fg/[0.06]",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.Value
        className="truncate data-placeholder:text-fg-placeholder"
        placeholder={placeholder}
      />
      <SelectPrimitive.Icon className="text-fg-muted">
        <ChevronsUpDownIcon className="size-3.5" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({ className, children, ...props }: SelectPrimitive.Popup.Props) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner sideOffset={4} alignItemWithTrigger={false} className="z-50">
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            "max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-lg border border-hairline bg-surface p-1 text-sm text-fg shadow-md outline-none transition-[opacity,transform] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0",
            className,
          )}
          {...props}
        >
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex h-9 cursor-default items-center gap-2 rounded-sm pr-8 pl-2.5 outline-none select-none data-disabled:opacity-50 data-highlighted:bg-tint",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2.5 text-fg">
        <CheckIcon className="size-3.5" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

export { Select, SelectTrigger, SelectContent, SelectItem };
