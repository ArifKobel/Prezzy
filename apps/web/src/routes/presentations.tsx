import type { Presentation } from "@Prezzy/shared";
import { Button } from "@Prezzy/ui/components/button";
import { Tile } from "@Prezzy/ui/components/card";
import { Checkbox } from "@Prezzy/ui/components/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@Prezzy/ui/components/dialog";
import { EmptyState } from "@Prezzy/ui/components/empty-state";
import { Input } from "@Prezzy/ui/components/input";
import { Spinner } from "@Prezzy/ui/components/spinner";
import { Tabs, TabsList, TabsTrigger } from "@Prezzy/ui/components/tabs";
import { cn } from "@Prezzy/ui/lib/utils";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LayoutGridIcon, ListIcon, PresentationIcon, SearchIcon, Trash2Icon } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth-guard";
import { PresentationRow } from "@/components/dashboard/presentation-row";
import { NewPresentationTile } from "@/components/dashboard/presentation-tile";
import { DashboardShell, formatTimeAgo } from "@/components/dashboard/shell";
import { PresentationThumbnail } from "@/components/presentation-thumbnail";
import { meQueryOptions } from "@/lib/api/auth";
import {
  firstSlideElementsQueryOptions,
  presentationsQueryOptions,
  useCreatePresentation,
  usePresentations,
  useRemovePresentation,
} from "@/lib/api/presentations";

export const Route = createFileRoute("/presentations")({
  component: PresentationsRoute,
  loader: async ({ context: { queryClient } }) => {
    try {
      const [, presentations] = await Promise.all([
        queryClient.ensureQueryData(meQueryOptions),
        queryClient.ensureQueryData(presentationsQueryOptions),
      ]);
      await Promise.all(
        presentations.map((p) => queryClient.ensureQueryData(firstSlideElementsQueryOptions(p.id))),
      );
    } catch {}
  },
});

function PresentationsRoute() {
  return (
    <AuthGuard
      authenticated={<PresentationsPage />}
      unauthenticated={<RedirectToLogin />}
      loading={
        <div className="flex h-full items-center justify-center">
          <Spinner />
        </div>
      }
    />
  );
}

function RedirectToLogin() {
  const navigate = useNavigate();
  navigate({ to: "/login" });
  return null;
}

function PresentationsPage() {
  const { data: presentations } = usePresentations();
  const createPresentation = useCreatePresentation();
  const removePresentation = useRemovePresentation();
  const navigate = useNavigate();

  const [view, setView] = useState<"grid" | "list">("grid");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [creating, setCreating] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!presentations) return [];
    return q ? presentations.filter((p) => p.title.toLowerCase().includes(q)) : presentations;
  }, [presentations, query]);

  async function handleCreateNew() {
    setCreating(true);
    try {
      const created = await createPresentation({ title: "Untitled Presentation" });
      navigate({ to: "/editor/$presentationId", params: { presentationId: created.id } });
    } finally {
      setCreating(false);
    }
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleDeleteSelected() {
    setDeleting(true);
    const ids = [...selected];
    const results = await Promise.allSettled(ids.map((id) => removePresentation({ id })));
    const failed = results.filter((r) => r.status === "rejected").length;
    setDeleting(false);
    setConfirmOpen(false);
    setSelected(new Set());
    if (failed > 0) toast.error(`Could not delete ${failed} of ${ids.length} presentations`);
    else toast.success(ids.length === 1 ? "Presentation deleted" : `${ids.length} presentations deleted`);
  }

  const count = presentations?.length ?? 0;

  return (
    <DashboardShell activePage="presentations">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-fg-strong">Presentations</h1>
          <p className="mt-1 text-sm text-fg-subtle">
            {count} {count === 1 ? "presentation" : "presentations"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-72">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-fg-muted" />
            <Input
              size="sm"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search presentations"
              className="pl-8"
            />
          </div>
          {selected.size > 0 && (
            <div className="flex items-center gap-1 pl-2">
              <span className="px-1 text-sm text-fg-subtle">{selected.size} selected</span>
              <Button variant="danger-soft" size="sm" onClick={() => setConfirmOpen(true)}>
                <Trash2Icon />
                Delete
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>
                Clear
              </Button>
            </div>
          )}
          <Tabs value={view} onValueChange={(v) => setView(v as "grid" | "list")} className="ml-auto">
            <TabsList>
              <TabsTrigger value="grid" aria-label="Grid view">
                <LayoutGridIcon />
              </TabsTrigger>
              <TabsTrigger value="list" aria-label="List view">
                <ListIcon />
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {presentations === undefined ? (
          <div className="flex h-60 items-center justify-center">
            <Spinner />
          </div>
        ) : count === 0 ? (
          <EmptyState
            icon={<PresentationIcon />}
            title="No presentations yet"
            description="Create your first presentation to get started."
            action={
              <Button onClick={handleCreateNew} loading={creating}>
                New presentation
              </Button>
            }
          />
        ) : filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-fg-subtle">No presentations match "{query}".</p>
        ) : view === "grid" ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-6 md:grid-cols-3 lg:grid-cols-4">
            {!query && <NewPresentationTile onClick={handleCreateNew} pending={creating} />}
            {filtered.map((p) => (
              <SelectableTile
                key={p.id}
                presentation={p}
                selected={selected.has(p.id)}
                selecting={selected.size > 0}
                onToggle={() => toggle(p.id)}
              />
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs">
            <div className="grid grid-cols-[minmax(0,1fr)_72px] gap-4 border-b border-hairline px-4 py-2 text-xs font-medium text-fg-subtle sm:grid-cols-[minmax(0,1fr)_120px_72px]">
              <span>Name</span>
              <span className="hidden sm:block">Last edited</span>
              <span />
            </div>
            <div className="divide-y divide-hairline">
              {filtered.map((p) => (
                <PresentationRow key={p.id} presentation={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Delete {selected.size} {selected.size === 1 ? "presentation" : "presentations"}?
            </DialogTitle>
            <DialogDescription>All their slides will be removed. This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
            <Button variant="danger" loading={deleting} onClick={handleDeleteSelected}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}

function SelectableTile({
  presentation: p,
  selected,
  selecting,
  onToggle,
}: {
  presentation: Presentation;
  selected: boolean;
  selecting: boolean;
  onToggle: () => void;
}) {
  const navigate = useNavigate();
  return (
    <div className="group/select relative">
      <button
        type="button"
        onClick={() =>
          selecting ? onToggle() : navigate({ to: "/editor/$presentationId", params: { presentationId: p.id } })
        }
        className={cn(
          "w-full rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-focus",
          selected && "[&_[data-slot=tile]>div:first-child]:border-fg [&_[data-slot=tile]>div:first-child]:ring-1 [&_[data-slot=tile]>div:first-child]:ring-fg",
        )}
      >
        <Tile title={p.title} meta={`Edited ${formatTimeAgo(p.updatedAt || p.createdAt)}`}>
          <PresentationThumbnail presentationId={p.id} theme={p.theme} />
        </Tile>
      </button>
      <div
        className={cn(
          "absolute top-3 left-3 flex size-6 items-center justify-center rounded-md bg-surface shadow-sm transition-opacity",
          selected || selecting ? "opacity-100" : "opacity-0 group-hover/select:opacity-100",
        )}
      >
        <Checkbox checked={selected} onCheckedChange={onToggle} aria-label={`Select ${p.title}`} />
      </div>
    </div>
  );
}
