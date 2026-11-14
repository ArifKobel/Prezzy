import { env } from "@Prezzy/env/web";
import { Button } from "@Prezzy/ui/components/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { OAuthInteraction } from "@/lib/api/oauth";
import { oauthInteraction } from "@/lib/api/oauth";

export const Route = createFileRoute("/oauth/authorize")({
  validateSearch: (search: Record<string, unknown>): { uid: string } => ({
    uid: typeof search.uid === "string" ? search.uid : "",
  }),
  component: OAuthAuthorizePage,
});

function OAuthAuthorizePage() {
  const { uid } = Route.useSearch();
  const [interaction, setInteraction] = useState<OAuthInteraction | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!uid) {
      setFailed(true);
      return;
    }
    oauthInteraction(uid).then(setInteraction).catch(() => setFailed(true));
  }, [uid]);

  useEffect(() => {
    if (interaction?.prompt === "login" && !interaction.user) {
      window.location.assign(`/login?oauth=${encodeURIComponent(uid)}`);
    }
  }, [interaction, uid]);

  if (failed) return <OAuthMessage title="Authorization request expired" />;
  if (!interaction) return <OAuthMessage title="Loading authorization request" />;

  const action = `${env.VITE_API_URL}/api/oauth-interactions/${encodeURIComponent(uid)}`;
  const permissions = interaction.scopes.filter((scope) => scope.startsWith("presentations:"));

  return (
    <main className="flex min-h-full items-center justify-center bg-canvas px-6 py-12 text-fg">
      <section className="w-full max-w-md rounded-xl border border-hairline bg-surface p-8 shadow-md">
        <Link to="/" className="text-md font-bold tracking-tight text-fg-strong">
          prezzy
        </Link>
        <p className="mt-8 text-xs font-medium text-fg-subtle">MCP authorization</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-fg-strong">
          Allow {interaction.client.name} to use Prezzy?
        </h1>
        <p className="mt-3 text-sm leading-6 text-fg-subtle">
          Signed in as {interaction.user?.email}. The client will be able to act on your presentations through MCP.
        </p>
        <div className="mt-6 flex flex-col gap-2 border-y border-hairline py-4">
          {permissions.map((scope) => (
            <p key={scope} className="text-sm text-fg">
              {scope === "presentations:write" ? "View and edit presentations" : "View presentations"}
            </p>
          ))}
        </div>
        <div className="mt-6 flex gap-2">
          <form method="post" action={action} className="flex-1">
            <input type="hidden" name="decision" value="deny" />
            <Button type="submit" variant="secondary" className="w-full">
              Deny
            </Button>
          </form>
          <form method="post" action={action} className="flex-1">
            <input type="hidden" name="decision" value="approve" />
            <Button type="submit" variant="primary" className="w-full">
              Allow
            </Button>
          </form>
        </div>
      </section>
    </main>
  );
}

function OAuthMessage({ title }: { title: string }) {
  return (
    <main className="flex min-h-full items-center justify-center bg-canvas px-6">
      <p className="text-sm text-fg-subtle">{title}</p>
    </main>
  );
}
