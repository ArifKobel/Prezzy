export function Shell({
  children,
  title,
  name,
  onChangeName,
}: {
  children: React.ReactNode;
  title?: string;
  name?: string;
  onChangeName?: () => void;
}) {
  return (
    <div className="flex min-h-svh flex-col bg-canvas text-fg">
      <header className="flex h-14 items-center justify-between gap-4 px-5">
        <span className="shrink-0 font-bold tracking-tight text-fg-strong">prezzy</span>
        <div className="flex min-w-0 items-center gap-3 text-sm">
          {title && <span className="truncate text-fg-subtle">{title}</span>}
          {name && (
            <button
              type="button"
              onClick={onChangeName}
              title="Change name"
              className="shrink-0 rounded-md px-2 py-1 font-medium text-fg-strong transition-colors hover:bg-tint"
            >
              {name}
            </button>
          )}
        </div>
      </header>
      <main className="flex flex-1 flex-col px-5 pt-4 pb-8">
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 [&>:only-child]:my-auto">{children}</div>
      </main>
    </div>
  );
}
