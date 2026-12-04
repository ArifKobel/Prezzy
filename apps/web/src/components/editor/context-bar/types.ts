import type { PresentationTheme, ResolvedSlideTheme, Slide, SlideElement } from "@Prezzy/shared";
import type { ElementPatch, ReorderAction } from "@Prezzy/editor-doc";
import type { EditorInstance } from "@/lib/editor/editor-state";

export interface QuestionSteps {
  question: boolean;
  results: boolean;
}

export type QuestionStepStage = "question" | "results";

export interface ContextBarProps {
  theme: PresentationTheme | null | undefined;
  slide: Pick<Slide, "id" | "bg"> | null;
  slideNumber: number;
  selected: SlideElement[];
  editor: EditorInstance | null;
  questionSteps: QuestionSteps;
  uploadingImageId: string | null;
  designOpen: boolean;
  onOpenDesign: () => void;
  onSetSlideBg: (slideId: string, bg: string | null) => void;
  onUpdateProps: (id: string, patch: ElementPatch) => void;
  onPersistContent: (id: string, html: string) => void;
  onToggleQuestionStep: (questionKey: string, stage: QuestionStepStage, enabled: boolean) => void;
  onDuplicate: (el: SlideElement) => void;
  onReorder: (id: string, action: ReorderAction) => void;
  onDelete: (ids: string[]) => void;
  onUploadImage: (id: string) => void;
  onImageFromLink: (id: string, currentSrc?: string) => void;
  className?: string;
}

export interface ElementModeProps {
  el: SlideElement;
  props: ContextBarProps;
}

export interface ThemedModeProps extends ElementModeProps {
  theme: ResolvedSlideTheme;
}
