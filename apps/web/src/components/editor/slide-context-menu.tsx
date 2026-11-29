import { ContextMenuContent, ContextMenuItem, ContextMenuSeparator } from "@Prezzy/ui/components/context-menu";
import { CopyIcon, LayoutGridIcon, LayoutTemplateIcon, Trash2Icon } from "lucide-react";

export function SlideContextMenu({
  canDelete,
  questionLabel,
  onPickLayout,
  onChangeLayout,
  onDuplicate,
  onDelete,
  onDeleteQuestion,
}: {
  canDelete: boolean;
  questionLabel?: string;
  onPickLayout: () => void;
  onChangeLayout?: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onDeleteQuestion?: () => void;
}) {
  return (
    <ContextMenuContent>
      <ContextMenuItem onClick={onPickLayout}>
        <LayoutGridIcon className="size-3.5" /> New slide after this
      </ContextMenuItem>
      {!questionLabel && onChangeLayout && (
        <ContextMenuItem onClick={onChangeLayout}>
          <LayoutTemplateIcon className="size-3.5" /> Change layout
        </ContextMenuItem>
      )}
      <ContextMenuItem onClick={onDuplicate}>
        <CopyIcon className="size-3.5" /> {questionLabel ? `Duplicate ${questionLabel.toLowerCase()}` : "Duplicate slide"}
      </ContextMenuItem>
      <ContextMenuSeparator />
      {questionLabel && onDeleteQuestion ? (
        <>
          <ContextMenuItem variant="destructive" disabled={!canDelete} onClick={onDeleteQuestion}>
            <Trash2Icon className="size-3.5" /> Delete {questionLabel.toLowerCase()}
          </ContextMenuItem>
          <ContextMenuItem variant="destructive" disabled={!canDelete} onClick={onDelete}>
            <Trash2Icon className="size-3.5" /> Delete only this step
          </ContextMenuItem>
        </>
      ) : (
        <ContextMenuItem variant="destructive" disabled={!canDelete} onClick={onDelete}>
          <Trash2Icon className="size-3.5" /> Delete slide
        </ContextMenuItem>
      )}
    </ContextMenuContent>
  );
}
