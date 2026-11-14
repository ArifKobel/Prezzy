import type { PresentationRow } from "@/db/schema";
import type { Presentation } from "@/shared";

export const toPresentation = (row: PresentationRow): Presentation => ({
  id: row.id,
  title: row.title,
  joinCode: row.joinCode,
  liveSlideId: row.liveSlideId,
  liveSince: row.liveSlideId ? (row.quizStartedAt ?? null) : null,
  theme: row.theme,
  createdAt: row.createdAt.getTime(),
  updatedAt: row.updatedAt.getTime(),
});
