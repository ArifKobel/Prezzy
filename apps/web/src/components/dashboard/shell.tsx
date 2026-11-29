import { Avatar } from "@Prezzy/ui/components/avatar";
import { Button } from "@Prezzy/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@Prezzy/ui/components/dropdown-menu";
import { Spinner } from "@Prezzy/ui/components/spinner";
import { cn } from "@Prezzy/ui/lib/utils";
import { Link, useNavigate } from "@tanstack/react-router";
import { LogOutIcon, PlusIcon, SettingsIcon } from "lucide-react";
import { useLogout, useMe } from "@/lib/api/auth";
import { useCreatePresentation } from "@/lib/api/presentations";

export function DashboardShell({
  activePage,
  children,
}: {
  activePage: "dashboard" | "presentations" | "settings";
  children: React.ReactNode;
}) {
  const { data: user } = useMe();
  const createPresentation = useCreatePresentation();
  const logout = useLogout();
  const navigate = useNavigate();

  async function handleCreateNew() {
    const created = await createPresentation({ title: "Untitled Presentation" });
    navigate({ to: "/editor/$presentationId", params: { presentationId: created.id } });
  }

  if (user === undefined) {
    return (
      <div className="flex h-full items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-canvas">
      <header className="flex h-14 shrink-0 items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Link to="/dashboard" className="text-md font-bold tracking-tight text-fg-strong">
          prezzy
        </Link>
        <nav className="flex min-w-0 items-center gap-0.5 sm:gap-1">
          <NavLink to="/dashboard" label="Home" active={activePage === "dashboard"} />
          <NavLink to="/presentations" label="Presentations" active={activePage === "presentations"} />
          <NavLink to="/settings" label="Settings" active={activePage === "settings"} />
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Button size="sm" onClick={handleCreateNew} className="max-sm:hidden">
            <PlusIcon />
            New presentation
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<button type="button" className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-focus" />}
            >
              <Avatar name={user?.name ?? "?"} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  <span className="block text-sm font-medium text-fg">{user?.name}</span>
                  {user?.email && <span className="block truncate text-xs font-normal text-fg-subtle">{user.email}</span>}
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate({ to: "/settings" })}>
                <SettingsIcon />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={() => logout()}>
                <LogOutIcon />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-8 pb-16">
        <div className="mx-auto w-full max-w-[1080px]">{children}</div>
      </main>
    </div>
  );
}

function NavLink({ to, label, active }: { to: string; label: string; active: boolean }) {
  return (
    <Link
      to={to}
      className={cn(
        "flex h-8 items-center rounded-md px-3 text-sm font-medium transition-colors",
        active ? "bg-tint-strong text-fg-strong" : "text-fg-subtle hover:bg-tint hover:text-fg",
      )}
    >
      {label}
    </Link>
  );
}

export function formatTimeAgo(ts: number) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
