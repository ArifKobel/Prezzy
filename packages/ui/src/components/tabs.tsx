"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cn } from "@Prezzy/ui/lib/utils";

function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root data-slot="tabs" className={cn("flex flex-col gap-3", className)} {...props} />
  );
}

function TabsList({
  className,
  variant = "segmented",
  children,
  ...props
}: TabsPrimitive.List.Props & { variant?: "segmented" | "underline" }) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(
        "group/tabs relative isolate flex w-fit items-center",
        variant === "segmented" && "gap-0.5 rounded-md bg-recessed p-0.5",
        variant === "underline" && "gap-4 border-b border-hairline",
        className,
      )}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        className={cn(
          "absolute -z-10 transition-[left,width,top,height] duration-200 ease-out",
          variant === "segmented" &&
            "top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-sm bg-surface shadow-sm dark:bg-tint-strong",
          variant === "underline" &&
            "bottom-[-1px] left-(--active-tab-left) h-0.5 w-(--active-tab-width) bg-fg",
        )}
      />
    </TabsPrimitive.List>
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex items-center justify-center gap-1.5 text-sm font-medium whitespace-nowrap text-fg-subtle transition-colors duration-150 outline-none select-none hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-50 data-active:text-fg [&_svg]:size-3.5",
        "group-data-[variant=segmented]/tabs:h-7 group-data-[variant=segmented]/tabs:rounded-sm group-data-[variant=segmented]/tabs:px-3",
        "group-data-[variant=underline]/tabs:h-9",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return <TabsPrimitive.Panel data-slot="tabs-content" className={cn("outline-none", className)} {...props} />;
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
