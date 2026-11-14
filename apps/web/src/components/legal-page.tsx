import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold tracking-tight text-fg-strong">{title}</h2>
      <div className="mt-3 space-y-3 text-base leading-relaxed text-fg-subtle">{children}</div>
    </section>
  );
}

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-canvas text-fg">
      <nav className="flex h-14 items-center justify-between border-b border-hairline px-8">
        <Link to="/" className="text-md font-bold tracking-tight text-fg-strong">
          prezzy
        </Link>
      </nav>

      <main className="flex-1 px-8 py-12">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight text-fg-strong">{title}</h1>
          <p className="mt-2 text-sm text-fg-subtle">Last updated: {updated}</p>

          {children}

          <p className="mt-12 pb-4 text-center text-xs text-fg-muted">
            © 2026 Prezzy. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
}
