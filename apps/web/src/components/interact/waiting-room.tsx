import { Heading } from "@/components/interact/heading";
import { useInteractSession } from "@/components/interact/session-context";

export function WaitingRoom() {
  const { participantName } = useInteractSession();
  return <Heading title={`You're in, ${participantName}.`} body="Questions appear here when the presenter starts." />;
}
