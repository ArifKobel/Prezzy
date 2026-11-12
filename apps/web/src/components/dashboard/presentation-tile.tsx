import type { Presentation } from "@Prezzy/shared";
import { Badge } from "@Prezzy/ui/components/badge";
import { Tile } from "@Prezzy/ui/components/card";
import { useNavigate } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { formatTimeAgo } from "@/components/dashboard/shell";
import { PresentationThumbnail } from "@/components/presentation-thumbnail";

export function PresentationTile({ presentation: p }: { presentation: Presentation }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate({ to: "/editor/$presentationId", params: { presentationId: p.id } })}
      className="rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      <Tile title={p.title} meta={`Edited ${formatTimeAgo(p.updatedAt || p.createdAt)}`}>
        <PresentationThumbnail presentationId={p.id} theme={p.theme} />
        {p.liveSlideId && <Badge live className="absolute top-2 left-2" />}
      </Tile>
    </button>
  );
}

export function NewPresentationTile({ onClick, pending }: { onClick: () => void; pending?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className="rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-60"
    >
      <Tile title="Blank presentation" meta="Start from scratch">
        <div className="flex size-full items-center justify-center bg-surface text-fg">
          <PlusIcon className="size-5" strokeWidth={1.75} />
        </div>
      </Tile>
    </button>
  );
}
