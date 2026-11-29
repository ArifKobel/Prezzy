export const DEFAULT_COUNTDOWN_SECONDS = 60;

export const COUNTDOWN_CHOICES = [30, 60, 120, 180, 300, 600];

export function countdownSeconds(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.round(value) : DEFAULT_COUNTDOWN_SECONDS;
}

export function formatCountdown(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}
