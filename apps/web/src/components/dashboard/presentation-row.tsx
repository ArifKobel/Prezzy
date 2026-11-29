import type { Presentation } from "@Prezzy/shared";
import { Badge } from "@Prezzy/ui/components/badge";
import { Button } from "@Prezzy/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@Prezzy/ui/components/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@Prezzy/ui/components/dropdown-menu";
import { useNavigate } from "@tanstack/react-router";
import { MoreHorizontalIcon, PencilIcon, PlayIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { formatTimeAgo } from "@/components/dashboard/shell";
import { PresentationThumbnail } from "@/components/presentation-thumbnail";
import { useRemovePresentation } from "@/lib/api/presentations";

export function PresentationRow({ presentation: p }: { presentation: Presentation }) {
  const navigate = useNavigate();
  const removePresentation = useRemovePresentation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const live = p.liveSlideId !== null;

  function openEditor() {
    navigate({ to: "/editor/$presentationId", params: { presentationId: p.id } });
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await removePresentation({ id: p.id });
      setConfirmOpen(false);
      toast.success("Presentation deleted");
    } catch {
      toast.error("Could not delete presentation");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="group/row relative grid grid-cols-[minmax(0,1fr)_72px] items-center sm:grid-cols-[minmax(0,1fr)_120px_72px] gap-4 px-4 py-2.5 transition-colors hover:bg-elevated">
      <button type="button" onClick={openEditor} className="absolute inset-0 rounded-[inherit]" aria-label={`Open ${p.title}`} />
      <div className="flex min-w-0 items-center gap-3">
        <div className="w-16 shrink-0 rounded-md border border-hairline bg-surface p-0.5">
          <div className="aspect-video overflow-hidden rounded-sm bg-recessed">
            <PresentationThumbnail presentationId={p.id} theme={p.theme} />
          </div>
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium text-fg">{p.title}</span>
          <span className="text-xs text-fg-subtle sm:hidden">{formatTimeAgo(p.updatedAt || p.createdAt)}</span>
        </div>
        {live && <Badge live />}
      </div>
      <div className="hidden text-sm text-fg-subtle sm:block">{formatTimeAgo(p.updatedAt || p.createdAt)}</div>
      <div className="relative flex justify-end gap-0.5 transition-opacity sm:opacity-0 sm:group-hover/row:opacity-100 sm:has-aria-expanded:opacity-100">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Present"
          onClick={() => navigate({ to: `/present/${p.id}` })}
        >
          <PlayIcon />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More" />}>
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={openEditor}>
              <PencilIcon />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate({ to: `/present/${p.id}` })}>
              <PlayIcon />
              Present
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => setConfirmOpen(true)}>
              <Trash2Icon />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete presentation?</DialogTitle>
            <DialogDescription>
              {p.title} and all its slides will be removed. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
