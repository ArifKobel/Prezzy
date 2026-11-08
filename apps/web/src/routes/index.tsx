import { buttonVariants } from "@Prezzy/ui/components/button";
import { cn } from "@Prezzy/ui/lib/utils";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import DemoButton from "@/components/demo-button";
import { Dither } from "@/components/landing/dither";
import { Features } from "@/components/landing/features";
import { barsField, codeField, deckField, glowField } from "@/components/landing/fields";
import { SwarmHero } from "@/components/landing/swarm-hero";
import { meQueryOptions } from "@/lib/api/auth";

const APP_DESCRIPTION =
  "Prezzy is a web app for building presentations and running them live. Your audience joins from their phones with a code or QR link to answer quizzes and word clouds in real time.";

const GITHUB_URL = "https://github.com/ArifKobel/Prezzy";

export const Route = createFileRoute("/")({
  component: LandingPage,
  head: () => ({
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "Prezzy",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web browser",
          url: "https://prezzy.kobel.click/",
          description: APP_DESCRIPTION,
          offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        }),
      },
    ],
  }),
  loader: async ({ context: { queryClient } }) => {
    const user = await queryClient.ensureQueryData(meQueryOptions).catch(() => null);
    if (user) throw redirect({ to: "/dashboard" });
  },
});

const STEPS = [
  {
    n: "1",
    field: deckField,
    title: "Build your deck",
    body: "Slides, layouts, themes and questions in one editor. Invite your team and edit together.",
  },
  {
    n: "2",
    field: codeField,
    title: "Share the code",
    body: "Start presenting and your audience joins from any phone with a six letter code or a QR link.",
  },
  {
    n: "3",
    field: barsField,
    title: "Watch the room answer",
    body: "Votes, answers and scores appear on your slide the moment they come in.",
  },
];

function SectionHead({ title, body }: { title: string; body?: string }) {
  return (
    <div>
      <h2 className="max-w-2xl text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-fg-strong">
        {title}
      </h2>
      {body && <p className="mt-3 max-w-xl text-md text-fg-subtle">{body}</p>}
    </div>
  );
}

function LandingPage() {
  return (
    <div className="min-h-svh overflow-x-hidden bg-canvas text-fg">
      <header className="sticky top-0 z-40 border-b border-transparent bg-canvas">
        <div className="flex h-14 items-center gap-6 px-9 sm:px-[52px]">
          <span className="text-md font-bold tracking-tight text-fg-strong">prezzy</span>
          <nav className="hidden items-center gap-1 sm:flex">
            <a href="#how" className="rounded-md px-3 py-1.5 text-sm font-medium text-fg-subtle hover:bg-tint hover:text-fg">
              How it works
            </a>
            <a
              href="#features"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-fg-subtle hover:bg-tint hover:text-fg"
            >
              Features
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-fg-subtle hover:bg-tint hover:text-fg"
            >
              GitHub
            </a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Sign in
            </Link>
            <DemoButton className={buttonVariants({ size: "sm" })}>Try the demo</DemoButton>
          </div>
        </div>
      </header>

      <main>
        <SwarmHero />

        <section id="how" className="scroll-mt-16 px-9 py-24 sm:px-[52px]">
          <SectionHead title="From deck to live room in three steps." />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.n} className="flex flex-col">
                <div className="overflow-hidden rounded-2xl border border-hairline bg-surface">
                  <Dither field={step.field} ink="var(--color-fg-strong)" className="aspect-[4/3] w-full" />
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-fg-strong">{step.title}</h3>
                <p className="mt-1 max-w-sm text-sm leading-relaxed text-fg-subtle">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="features" className="scroll-mt-16 px-9 py-24 sm:px-[52px]">
          <SectionHead title="Everything a live talk needs."
            body="No plugins, no extra tools. The editor, the presenter view and the audience app are one product."
          />
          <div className="mt-12">
            <Features />
          </div>
        </section>

        <section className="p-3">
          <div className="relative isolate overflow-hidden rounded-[28px] bg-[#0b0b0c] px-6 py-20 sm:px-10 sm:py-28">
            <Dither field={glowField} ink="#3b3b40" cell={5} className="absolute inset-0 -z-10 size-full" />
            <h2 className="max-w-2xl text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-white">
              Your next talk deserves a room that answers.
            </h2>
            <p className="mt-4 max-w-md text-md text-white/55">Free to use. Open source. Ready in a minute.</p>
            <div className="mt-8 flex flex-wrap gap-2">
              <DemoButton className={cn(buttonVariants({ variant: "brand", size: "lg" }), "px-6")}>
                Try the live demo
              </DemoButton>
              <Link
                to="/login"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  "px-6 text-white hover:bg-white/10 hover:text-white",
                )}
              >
                Create a free account
              </Link>
            </div>
          </div>
        </section>

        <section className="px-9 pt-10 pb-16 sm:px-[52px]">
          <p className="max-w-4xl text-xs leading-relaxed text-fg-muted">
            Accounts are free. You can sign up with an email address and a password, or use Sign in with Google, which
            Prezzy uses only to read your name and email address in order to create your account. Prezzy never posts
            anything to your Google account and requests no access to your other Google data. How we handle your data
            is described in our{" "}
            <Link to="/privacy" className="font-medium text-fg-subtle underline underline-offset-2 hover:text-fg">
              privacy policy
            </Link>
            .
          </p>
        </section>
      </main>

      <footer className="border-t border-hairline px-9 py-6 sm:px-[52px]">
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-fg-muted">
          <span className="font-bold tracking-tight text-fg">prezzy</span>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="hover:text-fg">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-fg">
              Terms
            </Link>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-fg">
              GitHub
            </a>
            <span>MIT licensed</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
