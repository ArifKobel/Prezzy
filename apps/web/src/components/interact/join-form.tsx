import { Button } from "@Prezzy/ui/components/button";
import { Input } from "@Prezzy/ui/components/input";
import { Heading } from "@/components/interact/heading";

export function JoinForm({
  name,
  setName,
  onJoin,
}: {
  name: string;
  setName: (name: string) => void;
  onJoin: () => void;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onJoin();
      }}
      className="flex flex-col gap-6"
    >
      <Heading title="What's your name?" body="It shows up on the leaderboard." />
      <div className="flex flex-col gap-3">
        <Input
          size="lg"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          maxLength={30}
          autoFocus
        />
        <Button type="submit" size="lg" className="w-full" disabled={!name.trim()}>
          Join
        </Button>
      </div>
    </form>
  );
}
