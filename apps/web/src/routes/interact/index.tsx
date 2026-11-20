import { Button } from "@Prezzy/ui/components/button";
import { Input } from "@Prezzy/ui/components/input";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Heading } from "@/components/interact/heading";
import { Shell } from "@/components/interact/shell";

export const Route = createFileRoute("/interact/")({
  component: InteractLanding,
});

function InteractLanding() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const valid = code.trim().length >= 4;

  function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (valid) navigate({ to: "/interact/$sessionCode", params: { sessionCode: code.trim().toUpperCase() } });
  }

  return (
    <Shell>
      <form onSubmit={handleJoin} className="flex flex-col gap-6">
        <Heading title="Join a presentation" body="Enter the code shown on the main screen." />
        <div className="flex flex-col gap-3">
          <Input
            size="lg"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Code"
            maxLength={8}
            autoFocus
            autoComplete="off"
            className="text-center font-semibold tracking-[0.2em] placeholder:font-normal placeholder:tracking-normal"
          />
          <Button type="submit" size="lg" className="w-full" disabled={!valid}>
            Join
          </Button>
        </div>
      </form>
    </Shell>
  );
}
