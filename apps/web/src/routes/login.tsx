import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import DemoButton from "@/components/demo-button";
import { AudienceStage } from "@/components/landing/audience-stage";
import SignInForm from "@/components/sign-in-form";
import SignUpForm from "@/components/sign-up-form";
import { meQueryOptions } from "@/lib/api/auth";

export const Route = createFileRoute("/login")({
  component: AuthPage,
  validateSearch: (search: Record<string, unknown>): { error?: string; oauth?: string } => ({
    ...(typeof search.error === "string" ? { error: search.error } : {}),
    ...(typeof search.oauth === "string" ? { oauth: search.oauth } : {}),
  }),
  loaderDeps: ({ search }) => ({ oauth: search.oauth }),
  loader: async ({ context: { queryClient }, deps }) => {
    const user = await queryClient.ensureQueryData(meQueryOptions).catch(() => null);
    if (user && !deps.oauth) throw redirect({ to: "/dashboard" });
  },
});

function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const { error, oauth } = Route.useSearch();
  const continueOAuth = () => {
    if (oauth) window.location.assign(`/oauth/authorize?uid=${encodeURIComponent(oauth)}`);
  };
  useEffect(() => {
    if (error === "google") toast.error("Google sign in failed");
  }, [error]);

  return (
    <div className="grid min-h-svh bg-canvas text-fg lg:grid-cols-2">
      <div className="flex min-h-svh flex-col">
        <header className="flex h-14 items-center px-9 sm:px-[52px]">
          <Link to="/" className="text-md font-bold tracking-tight text-fg-strong">
            prezzy
          </Link>
        </header>
        <main className="flex flex-1 items-center px-9 py-10 sm:px-[52px]">
          <div className="mx-auto w-full max-w-sm">
            {mode === "signin" ? (
              <SignInForm
                onSwitchToSignUp={() => setMode("signup")}
                onSuccess={oauth ? continueOAuth : undefined}
                hideGoogle={Boolean(oauth)}
              />
            ) : (
              <SignUpForm
                onSwitchToSignIn={() => setMode("signin")}
                onSuccess={oauth ? continueOAuth : undefined}
                hideGoogle={Boolean(oauth)}
              />
            )}
            <p className="mt-2 text-sm text-fg-subtle">
              Just looking around?{" "}
              <DemoButton className="font-medium text-fg-strong hover:underline disabled:opacity-40">
                Try the demo
              </DemoButton>
            </p>
          </div>
        </main>
        <footer className="flex items-center gap-5 px-9 py-6 text-xs text-fg-muted sm:px-[52px]">
          <Link to="/privacy" className="hover:text-fg">
            Privacy
          </Link>
          <Link to="/terms" className="hover:text-fg">
            Terms
          </Link>
          <span>MIT licensed</span>
        </footer>
      </div>
      <div className="hidden p-3 pl-0 lg:block">
        <AudienceStage className="sticky top-3 h-[calc(100svh-24px)] cursor-crosshair">
          <div data-avoid className="absolute bottom-10 left-10 z-10 max-w-sm cursor-auto">
            <p className="text-3xl leading-tight font-semibold tracking-tight text-white">Slides that talk back.</p>
            <p className="mt-2 text-sm text-white/50">Every tile is someone in the room, waiting for your next question.</p>
          </div>
        </AudienceStage>
      </div>
    </div>
  );
}
