export function isTextEntryTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (el?.tagName === "INPUT" || el?.tagName === "TEXTAREA") return true;
  return Boolean(el?.closest?.(".ProseMirror"));
}

export function arrowNudge(key: string, coarse: boolean): { dx: number; dy: number } | null {
  const step = coarse ? 5 : 1;
  const dx = key === "ArrowLeft" ? -step : key === "ArrowRight" ? step : 0;
  const dy = key === "ArrowUp" ? -step : key === "ArrowDown" ? step : 0;
  return dx === 0 && dy === 0 ? null : { dx, dy };
}

export function adjacentSlideId(
  slides: readonly { id: string }[],
  activeSlideId: string | null,
  direction: 1 | -1,
): string | null {
  const index = slides.findIndex((slide) => slide.id === activeSlideId);
  return slides[index + direction]?.id ?? null;
}
