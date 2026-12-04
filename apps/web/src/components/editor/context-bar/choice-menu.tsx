import {
  DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger,
} from "@Prezzy/ui/components/dropdown-menu";
import { cn } from "@Prezzy/ui/lib/utils";
import { ChevronDownIcon } from "lucide-react";
import type { ReactNode } from "react";
import { chipClass } from "./bar-primitives";

export interface Choice {
  value: string;
  label: ReactNode;
}

interface ChoiceMenuProps {
  label?: string;
  value: string;
  valueLabel: ReactNode;
  options: Choice[];
  onChange: (value: string) => void;
  title?: string;
}

export function ChoiceMenu({ label, value, valueLabel, options, onChange, title }: ChoiceMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger type="button" title={title} className={cn(chipClass(), "data-popup-open:bg-tint")}>
        {label && <span className="font-normal text-fg-muted">{label}</span>}
        <span className="max-w-36 truncate">{valueLabel}</span>
        <ChevronDownIcon className="size-3 text-fg-muted" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto min-w-36 whitespace-nowrap">
        <DropdownMenuRadioGroup value={value} onValueChange={(next) => onChange(String(next))}>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
