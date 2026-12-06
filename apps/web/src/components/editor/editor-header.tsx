import { Button } from "@Prezzy/ui/components/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@Prezzy/ui/components/dropdown-menu";
import { cn } from "@Prezzy/ui/lib/utils";
import { useIsMutating } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeftIcon, EllipsisIcon, ExternalLinkIcon, PlayIcon, Redo2Icon, Trash2Icon, Undo2Icon } from "lucide-react";
import { useState } from "react";

import { ClearResponsesDialog } from "@/components/editor/clear-responses-dialog";
import { EditableTitle } from "@/components/editor/editable-title";
import { PresenceAvatars } from "@/components/editor/presence-avatars";
import type { ProviderStatus } from "@/lib/editor/provider";
import { useEditorState, useEditorStore } from "@/lib/editor/use-editor";
import type { EditorView } from "@/lib/editor/use-editor-view";
import type { PresencePeer } from "@/lib/editor/use-presence";

const ISLAND = "absolute top-3 z-40 flex h-11 items-center rounded-[10px] border border-hairline bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.04)]";

const VIEW_LABEL: Record<EditorView, string> = { slides: "Slides", flow: "Flow" };

function usePresentHref(presentationId: string): string {
  const activeSlideId = useEditorState((state) => state.activeSlideId);
  return `/present/${presentationId}${activeSlideId ? `?slide=${activeSlideId}` : ""}`;
}

function syncLabel(status: ProviderStatus, saving: boolean): string {
  if (status === "offline") return "Offline";
  if (status === "connecting") return "Syncing";
  return saving ? "Saving" : "Saved";
}

export function EditorTitleIsland({
  presentationId,
  status,
  view,
  onViewChange,
}: {
  presentationId: string;
  status: ProviderStatus;
  view: EditorView;
  onViewChange: (view: EditorView) => void;
}) {
  const navigate = useNavigate();
  const store = useEditorStore();
  const title = useEditorState((state) => state.title);
  const saving = useIsMutating() > 0;
  const presentHref = usePresentHref(presentationId);
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <>
      <div className={cn(ISLAND, "left-3 gap-0.5 pl-1.5 pr-1.5")}>
        <button
          type="button"
          onClick={() => navigate({ to: "/dashboard" })}
          className="rounded-md px-1.5 py-1 text-md font-bold tracking-tight text-fg-strong transition-colors hover:bg-tint"
          title="Back to dashboard"
        >
          prezzy
        </button>
        <span className="mx-1.5 h-[18px] w-px bg-hairline" />
        <div className="flex min-w-0 items-baseline gap-2 pr-1">
          <EditableTitle title={title} onRename={(next) => store.setTitle(next)} />
          <span className="shrink-0 text-2xs text-fg-muted">{syncLabel(status, saving)}</span>
        </div>
        <div className="mr-0.5 flex rounded-md bg-recessed p-0.5">
          {(["slides", "flow"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onViewChange(mode)}
              className={cn(
                "h-7 rounded-[5px] px-3 text-xs text-fg-subtle transition-colors hover:text-fg-strong",
                view === mode && "bg-surface font-medium text-fg-strong shadow-xs",
              )}
            >
              {VIEW_LABEL[mode]}
            </button>
          ))}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="icon" className="size-[30px] text-fg-subtle" aria-label="More" />}
          >
            <EllipsisIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-auto min-w-56 whitespace-nowrap">
            <DropdownMenuItem onClick={() => navigate({ to: "/dashboard" })}><ArrowLeftIcon /> Back to dashboard</DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.open(presentHref, "_blank")}><ExternalLinkIcon /> Present in a new window</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => setConfirmClear(true)}><Trash2Icon /> Clear audience responses</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ClearResponsesDialog presentationId={presentationId} open={confirmClear} onOpenChange={setConfirmClear} />
    </>
  );
}

export function EditorActionsIsland({ presentationId, peers }: { presentationId: string; peers: PresencePeer[] }) {
  const navigate = useNavigate();
  const store = useEditorStore();
  const canUndo = useEditorState((state) => state.canUndo);
  const canRedo = useEditorState((state) => state.canRedo);
  const presentHref = usePresentHref(presentationId);

  return (
    <div className={cn(ISLAND, "right-3 gap-1 pl-2.5 pr-1.5")}>
      <PresenceAvatars peers={peers} />
      <Button variant="ghost" size="icon" className="size-8 text-fg-subtle" onClick={() => store.undo()} disabled={!canUndo} title="Undo (Ctrl Z)" aria-label="Undo">
        <Undo2Icon />
      </Button>
      <Button variant="ghost" size="icon" className="size-8 text-fg-subtle" onClick={() => store.redo()} disabled={!canRedo} title="Redo (Ctrl Shift Z)" aria-label="Redo">
        <Redo2Icon />
      </Button>
      <span className="mx-1 h-[18px] w-px bg-hairline" />
      <Button size="sm" onClick={() => navigate({ to: presentHref })}>
        <PlayIcon className="fill-current" />
        Present
      </Button>
    </div>
  );
}
