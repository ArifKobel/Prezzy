import type { ElementType } from "@Prezzy/shared";
import {
  ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut,
} from "@Prezzy/ui/components/context-menu";
import { HeadingIcon, ImageIcon, type LucideIcon, SquareIcon, Trash2Icon, TypeIcon } from "lucide-react";

const ADD_ITEMS: { type: ElementType; label: string; Icon: LucideIcon }[] = [
  { type: "heading", label: "Add heading", Icon: HeadingIcon },
  { type: "text", label: "Add text", Icon: TypeIcon },
  { type: "image", label: "Add image", Icon: ImageIcon },
  { type: "shape", label: "Add shape", Icon: SquareIcon },
];

export function CanvasContextMenuContent({
  hasSelection,
  onAdd,
  onDeleteSelected,
}: {
  hasSelection: boolean;
  onAdd: (type: ElementType) => void;
  onDeleteSelected: () => void;
}) {
  return (
    <ContextMenuContent>
      {ADD_ITEMS.map(({ type, label, Icon }) => (
        <ContextMenuItem key={type} onClick={() => onAdd(type)}><Icon className="size-3.5" /> {label}</ContextMenuItem>
      ))}
      {hasSelection && (
        <>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive" onClick={onDeleteSelected}>
            <Trash2Icon className="size-3.5" /> Delete selected
            <ContextMenuShortcut>Del</ContextMenuShortcut>
          </ContextMenuItem>
        </>
      )}
    </ContextMenuContent>
  );
}
