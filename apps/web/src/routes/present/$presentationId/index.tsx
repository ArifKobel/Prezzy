import { SlideCanvas } from "@/components/slide-canvas";
import type { ElementResponses } from "@/components/slide-canvas";
import { PresentControls } from "@/components/present/present-controls";
import { PresentEmptyState } from "@/components/present/present-empty-state";
import { PresentLoading } from "@/components/present/present-loading";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";

import { useAnswerCounts } from "@/lib/api/answer-counts";
import { useSlideElements } from "@/lib/api/elements";
import {
  endLiveOnUnload, useLeaderboard, useParticipantCount, useResponses, useSetLiveSlide,
} from "@/lib/api/interact";
import { isQuestion, sourceIdOf, STAGE_LABEL, stageOf, timerOf } from "@/lib/question";
import { usePresentation } from "@/lib/api/presentations";
import { useSlides } from "@/lib/api/slides";
import { useRealtime } from "@/lib/api/socket";

export const Route = createFileRoute("/present/$presentationId/")({
  component: PresentPage,
  validateSearch: (search: Record<string, unknown>) => ({
    slide: (search.slide as string) || undefined,
  }),
});

function PresentPage() {
  const { presentationId } = Route.useParams();
  const { slide: initialSlideId } = Route.useSearch();
  const pid = presentationId;
  const navigate = useNavigate();

  useRealtime(`presentation:${pid}`);

  const { data: presentation } = usePresentation(pid);
  const { data: slides } = useSlides(pid);

  const setLiveSlide = useSetLiveSlide();

  const [slideIndex, setSlideIndex] = useState(0);
  const [openedAt, setOpenedAt] = useState<number | null>(null);
  const initialSlideApplied = useRef(false);

  useEffect(() => {
    if (initialSlideApplied.current || !slides || !initialSlideId) return;
    const idx = slides.findIndex((s) => s.id === initialSlideId);
    if (idx >= 0) setSlideIndex(idx);
    initialSlideApplied.current = true;
  }, [slides, initialSlideId]);
  const [showControls, setShowControls] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalSlides = slides?.length ?? 0;
  const currentSlide = slides?.[slideIndex] ?? null;

  const { data: elements } = useSlideElements(currentSlide?.id ?? null);

  const questionEl = elements?.find(isQuestion) ?? null;
  const sourceId = questionEl ? sourceIdOf(questionEl) : null;
  const stage = questionEl ? stageOf(questionEl) : null;
  const timer = questionEl && stage === "voting" ? timerOf(questionEl) : 0;
  const { data: questionResponses } = useResponses(sourceId);

  const hasLeaderboard = elements?.some((el) => el.type === "leaderboard");
  const { data: leaderboard } = useLeaderboard(hasLeaderboard ? pid : null);

  const { data: participantCount } = useParticipantCount(pid);

  const answerCounts = useAnswerCounts(pid, slides, elements);

  const responsesMap: ElementResponses = {
    ...answerCounts.responses,
    ...(sourceId && questionResponses ? { [sourceId]: questionResponses } : {}),
  };

  useEffect(() => {
    if (!currentSlide) return;
    setOpenedAt(Date.now());
    setLiveSlide({ presentationId: pid, slideId: currentSlide.id });
  }, [currentSlide?.id, setLiveSlide, pid]);

  useEffect(() => {
    const onPageHide = () => endLiveOnUnload(pid);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      setLiveSlide({ presentationId: pid, slideId: null });
    };
  }, [setLiveSlide, pid]);

  const goNext = useCallback(() => {
    setSlideIndex((i) => Math.min(i + 1, Math.max(totalSlides - 1, 0)));
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    setSlideIndex((i) => Math.max(i - 1, 0));
  }, []);

  useEffect(() => {
    if (timer <= 0 || !openedAt || slideIndex >= totalSlides - 1) return;
    const wait = openedAt + timer * 1000 - Date.now();
    const id = setTimeout(goNext, Math.max(0, wait));
    return () => clearTimeout(id);
  }, [timer, openedAt, slideIndex, totalSlides, goNext]);

  const exitPresent = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    navigate({ to: "/editor/$presentationId", params: { presentationId } });
  }, [navigate, presentationId]);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      containerRef.current.requestFullscreen().catch(() => {});
    }
  }, []);

  useEffect(() => {
    function onFsChange() {
      setIsFullscreen(!!document.fullscreenElement);
    }
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (containerRef.current && !document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    }
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      switch (e.key) {
        case "ArrowRight":
        case "ArrowDown":
        case " ":
          e.preventDefault();
          goNext();
          break;
        case "ArrowLeft":
        case "ArrowUp":
          e.preventDefault();
          goPrev();
          break;
        case "Escape":
          exitPresent();
          break;
        case "f":
        case "F":
          toggleFullscreen();
          break;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev, exitPresent, toggleFullscreen]);

  const showControlsBriefly = useCallback(() => {
    setShowControls(true);
    if (controlsTimer.current) clearTimeout(controlsTimer.current);
    controlsTimer.current = setTimeout(() => setShowControls(false), 2500);
  }, []);

  useEffect(() => {
    return () => {
      if (controlsTimer.current) clearTimeout(controlsTimer.current);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  if (presentation === undefined || slides === undefined) {
    return <PresentLoading />;
  }

  if (presentation === null || totalSlides === 0) {
    return (
      <PresentEmptyState
        message={
          presentation === null
            ? "Presentation not found."
            : "No slides to present."
        }
        onExit={exitPresent}
      />
    );
  }

  const isFirst = slideIndex === 0;
  const isLast = slideIndex === totalSlides - 1;
  const stageLabel = stage
    ? `${STAGE_LABEL[stage]}${questionResponses ? `, ${questionResponses.length} ${questionResponses.length === 1 ? "answer" : "answers"}` : ""}`
    : null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black"
      onMouseMove={showControlsBriefly}
    >
      <SlideCanvas
        elements={elements ?? []}
        scaleToFit
        className="h-full w-full"
        responses={responsesMap}
        leaderboard={leaderboard}
        presentationId={pid}
        joinCode={presentation?.joinCode}
        openedAt={openedAt}
        theme={presentation?.theme}
        slideBg={currentSlide?.bg}
        answerSources={answerCounts.answerSources}
        live
      />

      <PresentControls
        visible={showControls}
        slideIndex={slideIndex}
        totalSlides={totalSlides}
        stageLabel={stageLabel}
        joinCode={presentation?.joinCode ?? null}
        participantCount={participantCount ?? 0}
        isFirst={isFirst}
        isLast={isLast}
        isFullscreen={isFullscreen}
        onExit={exitPresent}
        onPrev={goPrev}
        onNext={goNext}
        onToggleFullscreen={toggleFullscreen}
      />
    </div>
  );
}
