import type { SlideElement } from "@Prezzy/shared";
import { resolveSlideTheme } from "@Prezzy/shared/theme";
import { createFileRoute } from "@tanstack/react-router";
import { Spinner } from "@Prezzy/ui/components/spinner";
import { useEffect, useMemo, useRef, useState } from "react";
import { JoinForm } from "@/components/interact/join-form";
import { LeaderboardInteraction } from "@/components/interact/leaderboard-interaction";
import { QuizInteraction } from "@/components/interact/quiz-interaction";
import { SessionNotFound } from "@/components/interact/session-not-found";
import { InteractSessionProvider } from "@/components/interact/session-context";
import { Shell } from "@/components/interact/shell";
import { SlidePeek } from "@/components/interact/slide-peek";
import { WaitingRoom } from "@/components/interact/waiting-room";
import { WordCloudInteraction } from "@/components/interact/word-cloud-interaction";
import { Heading } from "@/components/interact/heading";
import { isQuestion, stageOf } from "@/lib/question";
import { useSlideElements } from "@/lib/api/elements";
import {
  useHeartbeat, usePresentationByJoinCode, useSubmitResponse,
} from "@/lib/api/interact";
import { useRealtime } from "@/lib/api/socket";

export const Route = createFileRoute("/interact/$sessionCode/")({
  component: AudiencePage,
});

function getParticipantId(): string {
  const key = "prezzy-participant-id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

function getSavedName(): string {
  return localStorage.getItem("prezzy-participant-name") ?? "";
}

function saveName(name: string) {
  localStorage.setItem("prezzy-participant-name", name);
}

function AudiencePage() {
  const { sessionCode } = Route.useParams();

  useRealtime(`join:${sessionCode}`);

  const { data: presentation } = usePresentationByJoinCode(sessionCode);
  const liveSlideId = presentation?.liveSlideId ?? null;
  const liveSince = presentation?.liveSince ?? null;

  const { data: elements } = useSlideElements(liveSlideId);

  const submitResponse = useSubmitResponse();
  const heartbeat = useHeartbeat();
  const participantId = useRef("");

  const [ready, setReady] = useState(false);
  const [name, setName] = useState("");
  const [nameSubmitted, setNameSubmitted] = useState(false);

  useEffect(() => {
    participantId.current = getParticipantId();
    const saved = getSavedName();
    setName(saved);
    setNameSubmitted(!!saved);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!presentation?.id || !nameSubmitted) return;
    const send = () =>
      heartbeat({
        joinCode: sessionCode,
        participantId: participantId.current,
        participantName: name || undefined,
      }).catch(() => {});
    send();
    const interval = setInterval(send, 10_000);
    return () => clearInterval(interval);
  }, [presentation?.id, nameSubmitted, name, heartbeat, sessionCode]);

  const theme = useMemo(() => resolveSlideTheme(presentation?.theme), [presentation?.theme]);

  const questionEl = elements?.find(isQuestion) ?? null;
  const leaderboardEl = elements?.find((el) => el.type === "leaderboard") ?? null;
  const session = useMemo(() => {
    if (!presentation) return null;
    return {
      presentationId: presentation.id,
      theme,
      participantId: participantId.current,
      participantName: name,
      liveSince,
      submit: (elementId: string, value: string) =>
        submitResponse({
          elementId,
          participantId: participantId.current,
          participantName: name || undefined,
          value,
        }),
    };
  }, [presentation, theme, name, liveSince, submitResponse]);

  if (presentation === undefined || !ready) {
    return (
      <Shell>
        <div className="flex items-center justify-center gap-2.5 text-sm text-fg-subtle">
          <Spinner />
          Connecting
        </div>
      </Shell>
    );
  }

  if (presentation === null || !session) {
    return (
      <Shell>
        <SessionNotFound />
      </Shell>
    );
  }

  if (!nameSubmitted) {
    return (
      <Shell title={presentation.title}>
        <JoinForm
          name={name}
          setName={setName}
          onJoin={() => {
            saveName(name.trim());
            setNameSubmitted(true);
          }}
        />
      </Shell>
    );
  }

  return (
    <InteractSessionProvider value={session}>
      <Shell
        title={presentation.title}
        name={name}
        onChangeName={() => setNameSubmitted(false)}
      >
        {!liveSlideId ? (
          <WaitingRoom />
        ) : questionEl ? (
          <QuestionView key={questionEl.id} element={questionEl} />
        ) : leaderboardEl ? (
          <LeaderboardInteraction element={leaderboardEl} />
        ) : (
          <SlidePeek elements={elements ?? []} theme={presentation.theme} />
        )}
      </Shell>
    </InteractSessionProvider>
  );
}

function QuestionView({ element }: { element: SlideElement }) {
  const stage = stageOf(element);
  const isCloud = element.type === "wordcloud";
  const title = (isCloud ? element.props?.prompt : element.props?.question) || "Question";

  if (stage === "question") {
    return <Heading title={title} body="Get ready. Answering opens in a moment." />;
  }
  if (isCloud) {
    return stage === "voting" ? (
      <WordCloudInteraction element={element} />
    ) : (
      <Heading title={title} body="The answers are on the screen." />
    );
  }
  return <QuizInteraction element={element} stage={stage} />;
}
