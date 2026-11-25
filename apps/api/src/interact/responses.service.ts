import { ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, count, desc, eq } from "drizzle-orm";
import { AccessService } from "@/access/access.service";
import { DRIZZLE } from "@/db/db.constants";
import type { Database } from "@/db/db.types";
import { audienceResponses } from "@/db/schema";
import { EventsService } from "@/events/events.service";
import type { AudienceResponse } from "@/shared";
import type { SubmitResponseDto } from "@/interact/dto/submit-response.dto";
import { toResponse } from "@/interact/response.serializer";

const TIMER_GRACE_SECONDS = 2;
const DEFAULT_MAX_RESPONSES = 1;

@Injectable()
export class ResponsesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly access: AccessService,
    private readonly events: EventsService,
  ) {}

  async listByElement(elementId: string): Promise<AudienceResponse[]> {
    const rows = await this.db
      .select()
      .from(audienceResponses)
      .where(eq(audienceResponses.elementId, elementId))
      .orderBy(desc(audienceResponses.createdAt))
      .limit(500);
    return rows.map(toResponse);
  }

  async submit(dto: SubmitResponseDto): Promise<AudienceResponse> {
    const { element, slide, presentation } = await this.access.element(dto.elementId);
    const target = this.access.target(presentation);

    if (element.type !== "quiz" && element.type !== "wordcloud") {
      throw new ConflictException("This element does not take answers");
    }
    if (element.props?.sourceId) {
      throw new ConflictException("Answers go to the voting slide of this question");
    }
    if (presentation.liveSlideId !== slide.id) {
      throw new ConflictException("This question is not open right now");
    }

    const timerSeconds = element.props?.timerSeconds ?? 0;
    const openedAt = presentation.quizStartedAt ?? 0;
    const elapsed = openedAt > 0 ? (Date.now() - openedAt) / 1000 : 0;
    if (timerSeconds > 0 && elapsed > timerSeconds + TIMER_GRACE_SECONDS) {
      throw new ConflictException("Time is up for this question");
    }

    let correct: boolean | null = null;
    let score: number | null = null;

    if (element.type === "quiz") {
      const options = element.props?.options ?? [];
      if (!options.includes(dto.value)) {
        throw new ConflictException("Unknown answer");
      }
      const correctOption = element.props?.correctOption;
      if (correctOption != null) {
        correct = dto.value === options[correctOption];
        const timeScoring = (element.props?.timeScoring ?? true) && timerSeconds > 0;
        if (!correct) score = 0;
        else if (!timeScoring) score = 1000;
        else score = Math.max(100, Math.round(1000 * Math.max(0, 1 - elapsed / timerSeconds)));
      }

      const [previous] = await this.db
        .select()
        .from(audienceResponses)
        .where(
          and(
            eq(audienceResponses.elementId, dto.elementId),
            eq(audienceResponses.participantId, dto.participantId),
          ),
        )
        .limit(1);

      if (previous) {
        if (correctOption != null) {
          throw new ConflictException("You already answered this question");
        }
        const [updated] = await this.db
          .update(audienceResponses)
          .set({
            value: dto.value,
            correct,
            score,
            participantName: dto.participantName ?? previous.participantName,
          })
          .where(eq(audienceResponses.id, previous.id))
          .returning();
        if (!updated) throw new NotFoundException("Response not found");
        this.events.responsesChanged(target, dto.elementId);
        return toResponse(updated);
      }
    }

    if (element.type === "wordcloud") {
      const maxResponses = element.props?.maxResponses ?? DEFAULT_MAX_RESPONSES;
      const [existing] = await this.db
        .select({ value: count() })
        .from(audienceResponses)
        .where(
          and(
            eq(audienceResponses.elementId, dto.elementId),
            eq(audienceResponses.participantId, dto.participantId),
          ),
        );
      if ((existing?.value ?? 0) >= maxResponses) {
        throw new ConflictException("Maximum number of responses reached");
      }
    }

    const [created] = await this.db
      .insert(audienceResponses)
      .values({
        elementId: dto.elementId,
        participantId: dto.participantId,
        participantName: dto.participantName ?? null,
        value: dto.value,
        correct,
        score,
        createdAt: Date.now(),
      })
      .returning();
    if (!created) throw new NotFoundException("Element not found");

    this.events.responsesChanged(target, dto.elementId);
    return toResponse(created);
  }
}
