import { Card, CardHeader, CardTitle, Tile } from "@Prezzy/ui/components/card";
import { EmptyState } from "@Prezzy/ui/components/empty-state";
import { Spinner } from "@Prezzy/ui/components/spinner";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PresentationIcon } from "lucide-react";
import { useState } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { PresentationRow } from "@/components/dashboard/presentation-row";
import { NewPresentationTile, PresentationTile } from "@/components/dashboard/presentation-tile";
import { DashboardShell } from "@/components/dashboard/shell";
import DemoButton from "@/components/demo-button";
import { meQueryOptions, useMe } from "@/lib/api/auth";
import {
  firstSlideElementsQueryOptions,
  presentationsQueryOptions,
  useCreatePresentation,
  usePresentations,
} from "@/lib/api/presentations";

export const Route = createFileRoute("/dashboard")({
  component: DashboardRoute,
  loader: async ({ context: { queryClient } }) => {
    try {
      const [, presentations] = await Promise.all([
        queryClient.ensureQueryData(meQueryOptions),
        queryClient.ensureQueryData(presentationsQueryOptions),
      ]);
      await Promise.all(
        presentations.slice(0, 12).map((p) => queryClient.ensureQueryData(firstSlideElementsQueryOptions(p.id))),
      );
    } catch {}
  },
});

function DashboardRoute() {
  return (
    <AuthGuard
      authenticated={<DashboardPage />}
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

function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Up late";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function DashboardPage() {
  const { data: user } = useMe();
  const { data: presentations } = usePresentations();
  const createPresentation = useCreatePresentation();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);

  async function handleCreateNew() {
    setCreating(true);
    try {
      const created = await createPresentation({ title: "Untitled Presentation" });
      navigate({ to: "/editor/$presentationId", params: { presentationId: created.id } });
    } finally {
      setCreating(false);
    }
  }

  const firstName = user?.name?.split(" ")[0];
  const recent = presentations?.slice(0, 3) ?? [];

  return (
    <DashboardShell activePage="dashboard">
      <div className="flex flex-col gap-10">
        <h1 className="text-3xl font-semibold tracking-tight text-fg-strong">
          {greeting()}
          {firstName ? `, ${firstName}` : ""}
        </h1>

        <Card>
          <CardHeader>
            <CardTitle>Start something new</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <NewPresentationTile onClick={handleCreateNew} pending={creating} />
            <DemoButton className="rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-focus">
              <Tile title="Live quiz demo" meta="See how the audience joins">
                <div className="flex size-full flex-col justify-end gap-0.5 bg-fg-strong p-3 text-fg-inverse">
                  <span className="text-2xs font-medium opacity-60">Quiz</span>
                  <span className="text-sm leading-tight font-semibold tracking-tight">What keeps everyone's edits in sync?</span>
                </div>
              </Tile>
            </DemoButton>
            {recent.slice(0, 2).map((p) => (
              <PresentationTile key={p.id} presentation={p} />
            ))}
          </div>
        </Card>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-semibold tracking-tight text-fg-strong">Your presentations</h2>
            {presentations && presentations.length > 8 && (
              <Link to="/presentations" className="text-sm font-medium text-fg-subtle hover:text-fg">
                View all
              </Link>
            )}
          </div>

          {presentations === undefined ? (
            <div className="flex h-40 items-center justify-center">
              <Spinner />
            </div>
          ) : presentations.length === 0 ? (
            <EmptyState
              icon={<PresentationIcon />}
              title="No presentations yet"
              description="Create a blank presentation or open the demo to see a live quiz in action."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs">
              <div className="grid grid-cols-[minmax(0,1fr)_72px] gap-4 border-b border-hairline px-4 py-2 text-xs font-medium text-fg-subtle sm:grid-cols-[minmax(0,1fr)_120px_72px]">
                <span>Name</span>
                <span className="hidden sm:block">Last edited</span>
                <span />
              </div>
              <div className="divide-y divide-hairline">
                {presentations.slice(0, 8).map((p) => (
                  <PresentationRow key={p.id} presentation={p} />
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
