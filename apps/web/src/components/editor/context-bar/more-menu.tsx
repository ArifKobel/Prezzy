import type { SlideElement } from "@Prezzy/shared";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from "@Prezzy/ui/components/dropdown-menu";
import {
  ArrowDownIcon, ArrowUpIcon, BlendIcon, CopyIcon, EllipsisIcon, FlipHorizontal2Icon, FlipVertical2Icon,
  Trash2Icon,
} from "lucide-react";
import type { ReactNode } from "react";
import { iconBtnClass } from "./bar-primitives";
import type { ContextBarProps } from "./types";

const OPACITY_CHOICES = [100, 75, 50, 25];

export function MoreMenu({ children }: { children: ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger type="button" className={iconBtnClass} aria-label="More" title="More">
        <EllipsisIcon className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-48 whitespace-nowrap">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface ElementItemProps {
  el: SlideElement;
  onUpdateProps: ContextBarProps["onUpdateProps"];
}

export function OpacitySub({ el, onUpdateProps }: ElementItemProps) {
  const opacity = el.props?.opacity ?? 100;
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <BlendIcon /> Opacity
        <span className="ml-auto pl-3 text-xs text-fg-muted tabular-nums">{opacity}%</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuRadioGroup
          value={String(opacity)}
          onValueChange={(next) => onUpdateProps(el.id, { opacity: Number(next) })}
        >
          {OPACITY_CHOICES.map((n) => (
            <DropdownMenuRadioItem key={n} value={String(n)} className="tabular-nums">
              {n}%
            </DropdownMenuRadioItem>
          ))}
          {!OPACITY_CHOICES.includes(opacity) && (
            <DropdownMenuRadioItem value={String(opacity)} className="tabular-nums">
              {opacity}%
            </DropdownMenuRadioItem>
          )}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

export function FlipItems({ el, onUpdateProps }: ElementItemProps) {
  return (
    <>
      <DropdownMenuItem onClick={() => onUpdateProps(el.id, { flipX: !(el.props?.flipX ?? false) })}>
        <FlipHorizontal2Icon /> Flip horizontal
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => onUpdateProps(el.id, { flipY: !(el.props?.flipY ?? false) })}>
        <FlipVertical2Icon /> Flip vertical
      </DropdownMenuItem>
    </>
  );
}

interface ArrangeItemsProps {
  el: SlideElement;
  onReorder: ContextBarProps["onReorder"];
  onDuplicate?: ContextBarProps["onDuplicate"];
}

export function ArrangeItems({ el, onReorder, onDuplicate }: ArrangeItemsProps) {
  return (
    <>
      {onDuplicate && (
        <DropdownMenuItem onClick={() => onDuplicate(el)}>
          <CopyIcon /> Duplicate
        </DropdownMenuItem>
      )}
      <DropdownMenuItem onClick={() => onReorder(el.id, "forward")}>
        <ArrowUpIcon /> Bring forward
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => onReorder(el.id, "backward")}>
        <ArrowDownIcon /> Send backward
      </DropdownMenuItem>
    </>
  );
}

export function DeleteItem({ el, onDelete }: { el: SlideElement; onDelete: ContextBarProps["onDelete"] }) {
  return (
    <DropdownMenuItem variant="destructive" onClick={() => onDelete([el.id])}>
      <Trash2Icon /> Delete
    </DropdownMenuItem>
  );
}
