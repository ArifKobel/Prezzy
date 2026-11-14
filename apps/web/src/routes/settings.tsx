import { Avatar } from "@Prezzy/ui/components/avatar";
import { Button } from "@Prezzy/ui/components/button";
import { Panel, PanelRow } from "@Prezzy/ui/components/card";
import { Spinner } from "@Prezzy/ui/components/spinner";
import { Tabs, TabsList, TabsTrigger } from "@Prezzy/ui/components/tabs";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LogOutIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { DashboardShell } from "@/components/dashboard/shell";
import { ChangePasswordDialog } from "@/components/settings/password-form";
import { ProfileNameRow } from "@/components/settings/profile-form";
import { useTheme } from "@/components/theme-provider";
import { meQueryOptions, useLogout, useMe } from "@/lib/api/auth";

export const Route = createFileRoute("/settings")({
  component: SettingsRoute,
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(meQueryOptions).catch(() => null),
});

function SettingsRoute() {
  return (
    <AuthGuard
      authenticated={<SettingsPage />}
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

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-4 border-t border-hairline py-8 first:border-t-0 first:pt-0 md:grid-cols-[240px_1fr] md:gap-10">
      <div>
        <h2 className="text-base font-semibold text-fg-strong">{title}</h2>
        <p className="mt-1 text-sm text-fg-subtle">{description}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <Tabs value={mounted ? (theme ?? "light") : "light"} onValueChange={(v) => setTheme(v as string)}>
      <TabsList>
        <TabsTrigger value="light">
          <SunIcon />
          Light
        </TabsTrigger>
        <TabsTrigger value="dark">
          <MoonIcon />
          Dark
        </TabsTrigger>
        <TabsTrigger value="system">
          <MonitorIcon />
          System
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

function SettingsPage() {
  const { data: user } = useMe();
  const logout = useLogout();

  return (
    <DashboardShell activePage="settings">
      <div className="flex max-w-4xl flex-col gap-10">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-fg-strong">Settings</h1>
          <p className="mt-1 text-sm text-fg-subtle">Manage your account and how Prezzy looks for you.</p>
        </div>

        <div className="flex flex-col">
          <Section title="Profile" description="How you appear to collaborators and your audience.">
            {user && (
              <Panel>
                <div className="flex items-center gap-3 px-4 py-4">
                  <Avatar name={user.name} size="lg" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-fg">{user.name}</p>
                    <p className="truncate text-xs text-fg-subtle">{user.email}</p>
                  </div>
                </div>
                <ProfileNameRow name={user.name} />
              </Panel>
            )}
          </Section>

          <Section title="Appearance" description="Choose a theme for the dashboard and editor.">
            <Panel>
              <PanelRow label="Theme">
                <ThemeSwitch />
              </PanelRow>
            </Panel>
          </Section>

          <Section title="Security" description="Keep your account protected.">
            <Panel>
              <PanelRow label="Password" hint="Change the password you use to sign in">
                <ChangePasswordDialog />
              </PanelRow>
            </Panel>
          </Section>

          <Section title="Session" description="You are signed in on this device.">
            <Panel>
              <PanelRow label="Sign out" hint="End your session on this device">
                <Button variant="secondary" size="sm" onClick={() => logout()}>
                  <LogOutIcon />
                  Sign out
                </Button>
              </PanelRow>
            </Panel>
          </Section>
        </div>
      </div>
    </DashboardShell>
  );
}
