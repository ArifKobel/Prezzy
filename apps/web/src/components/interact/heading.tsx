export function Heading({ title, body }: { title: React.ReactNode; body?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h1 className="text-2xl font-semibold text-balance text-fg-strong">{title}</h1>
      {body && <p className="text-sm text-fg-subtle">{body}</p>}
    </div>
  );
}
