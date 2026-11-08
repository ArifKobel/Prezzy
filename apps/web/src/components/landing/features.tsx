const LEADERBOARD = `+----+-----------+-------+
| 01 | Lena      |  2840 |
+----+-----------+-------+
| 02 | Jonas     |  2610 |
| 03 | Mira      |  2390 |
+----+-----------+-------+`;

const COLLAB = `+--------------------------+
| Q3 Kickoff_              |
| ===============          |
| ==========               |
+--------------------------+
      ^ lena        ^ jonas`;

const JOIN = `+---+---+---+---+---+---+
| K | 3 | E | A | K | D |
+---+---+---+---+---+---+
   prezzy.app, no install`;

const TERMINAL = `$ claude "add a 5 question quiz"
> slide_create ........ 5/5
> slide_preview ....... ok
done: Q3 Kickoff is ready`;

const MIT = String.raw` __  __ ___ _____
|  \/  |_ _|_   _|
| |\/| || |  | |
| |  | || |  | |
|_|  |_|___| |_|`;

function Ascii({ children }: { children: React.ReactNode }) {
  return <pre className="font-mono text-[11px] leading-[1.35] whitespace-pre text-fg">{children}</pre>;
}

function Leaderboard() {
  const [top, ...rest] = LEADERBOARD.split("\n");
  return (
    <Ascii>
      {top}
      {"\n"}
      <span className="bg-brand text-on-brand">{rest[0]}</span>
      {"\n"}
      {rest.slice(1).join("\n")}
    </Ascii>
  );
}

function Cloud() {
  return (
    <div className="flex max-w-60 flex-wrap items-baseline justify-center gap-x-3 gap-y-1 font-mono text-fg">
      <span className="text-2xl font-semibold">interactive</span>
      <span className="text-sm text-fg-subtle">fun</span>
      <span className="text-lg">engaging</span>
      <span className="text-xs text-fg-muted">finally</span>
      <span className="bg-brand px-1 text-sm text-on-brand">wow</span>
      <span className="text-xs text-fg-muted">smooth</span>
      <span className="text-base text-fg-subtle">loved it</span>
    </div>
  );
}

const FEATURES = [
  {
    title: "Live quizzes",
    body: "Timed questions, points for speed and a leaderboard after every round.",
    visual: <Leaderboard />,
  },
  {
    title: "Word clouds",
    body: "Ask an open question and watch the answers grow into a cloud on your slide.",
    visual: <Cloud />,
  },
  {
    title: "Edit together",
    body: "Build the deck with your team in real time, cursors and all.",
    visual: <Ascii>{COLLAB}</Ascii>,
  },
  {
    title: "Join without an app",
    body: "Your audience types a six letter code or scans a QR link. No account, no install.",
    visual: <Ascii>{JOIN}</Ascii>,
  },
  {
    title: "Build with AI",
    body: "Connect Claude or any MCP client and let it draft, edit and restructure your deck.",
    visual: <Ascii>{TERMINAL}</Ascii>,
  },
  {
    title: "Open source",
    body: "The whole stack is on GitHub under the MIT license. Self host it or read how it works.",
    visual: (
      <div className="flex flex-col items-center gap-3">
        <Ascii>{MIT}</Ascii>
        <span className="font-mono text-[11px] text-fg-subtle">TanStack Start / NestJS / Yjs / Postgres</span>
      </div>
    ),
  },
];

export function Features() {
  return (
    <div className="grid gap-px overflow-hidden rounded-2xl border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-3">
      {FEATURES.map((f) => (
        <div key={f.title} className="flex flex-col bg-canvas">
          <div className="flex h-52 items-center justify-center overflow-hidden px-6">{f.visual}</div>
          <div className="border-t border-dashed border-hairline px-6 py-5">
            <h3 className="text-base font-semibold text-fg-strong">{f.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-fg-subtle">{f.body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
