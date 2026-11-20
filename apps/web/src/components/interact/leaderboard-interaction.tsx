import type { SlideElement } from "@Prezzy/shared";
import { cn } from "@Prezzy/ui/lib/utils";
import { Heading } from "@/components/interact/heading";
import { useInteractSession } from "@/components/interact/session-context";
import { useLeaderboard } from "@/lib/api/interact";

export function LeaderboardInteraction(_props: { element: SlideElement }) {
  const { presentationId, participantName } = useInteractSession();
  const { data: entries } = useLeaderboard(presentationId);

  if (!entries || entries.length === 0) {
    return <Heading title="Leaderboard" body="No scores yet. Answer a quiz to get on the board." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <Heading title="Leaderboard" />
      <ol className="flex flex-col">
        {entries.slice(0, 10).map((entry, i) => {
          const isMe = entry.name === participantName;
          return (
            <li
              key={`${entry.name}-${i}`}
              className={cn("flex h-11 items-center gap-3 rounded-lg px-3 text-sm", isMe && "bg-tint font-medium")}
            >
              <span className="w-5 text-fg-muted tabular-nums">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-fg-strong">
                {entry.name}
                {isMe && <span className="ml-1.5 font-normal text-fg-subtle">you</span>}
              </span>
              <span className="text-fg tabular-nums">{entry.score.toLocaleString()}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
