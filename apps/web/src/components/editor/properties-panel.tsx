import type { SlideElement } from "@Prezzy/shared";
import { Button } from "@Prezzy/ui/components/button";
import {
  AlignLeftIcon,
  ArrowLeftIcon,
  BarChart3Icon,
  CircleCheckIcon,
  CloudIcon,
  HeadingIcon,
  ImageIcon,
  QrCodeIcon,
  SquareIcon,
  Trash2Icon,
  TrophyIcon,
} from "lucide-react";
import { PropSlider } from "@/components/editor/editor-ui";
import { ImageProperties } from "@/components/editor/properties/image-properties";
import { PositionSection } from "@/components/editor/properties/position-section";
import { QuestionProperties } from "@/components/editor/properties/question-properties";
import { ShapeProperties } from "@/components/editor/properties/shape-properties";
import { StyleSection } from "@/components/editor/properties/style-section";
import { useEditorActions, useEditorCtxState } from "@/lib/editor/editor-context";
import { isQuestion, QUESTION_KIND_LABEL } from "@/lib/question";

const TYPE_LABEL: Record<string, string> = {
  heading: "Heading",
  text: "Text",
  image: "Image",
  shape: "Shape",
  leaderboard: "Leaderboard",
  qrcode: "Join QR code",
};

function Tile({
  icon,
  label,
  onClick,
  disabled,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex flex-col items-center gap-1.5 rounded-lg bg-recessed py-3 text-xs text-fg-subtle transition-colors hover:bg-tint hover:text-fg-strong disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4"
    >
      {icon}
      {label}
    </button>
  );
}

function Row({
  icon,
  title,
  body,
  onClick,
  disabled,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-recessed disabled:pointer-events-none disabled:opacity-40"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-recessed text-fg-subtle [&_svg]:size-4">
        {icon}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-medium text-fg-strong">{title}</span>
        <span className="truncate text-2xs text-fg-subtle">{body}</span>
      </span>
    </button>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-medium text-fg-subtle">{title}</h3>
      {children}
    </section>
  );
}

export function PropertiesPanel({ selectedEl }: { selectedEl: SlideElement | undefined }) {
  const actions = useEditorActions();
  const { activeSlideId, hasInteractiveElement } = useEditorCtxState();

  if (selectedEl) {
    const question = isQuestion(selectedEl);
    return (
      <>
        <div className="flex h-11 shrink-0 items-center gap-1 border-b border-hairline px-2">
          <Button variant="ghost" size="icon" className="size-7" onClick={actions.deselect} aria-label="Back to insert">
            <ArrowLeftIcon />
          </Button>
          <span className="flex-1 text-sm font-medium text-fg-strong">
            {question ? QUESTION_KIND_LABEL(selectedEl) : (TYPE_LABEL[selectedEl.type] ?? selectedEl.type)}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 hover:text-danger-fg"
            onClick={() => actions.deleteElement(selectedEl.id)}
            aria-label="Delete element"
            title="Delete (Del)"
          >
            <Trash2Icon />
          </Button>
        </div>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-3">
          {question && <QuestionProperties el={selectedEl} />}
          <PositionSection el={selectedEl} />
          {selectedEl.type === "image" && <ImageProperties el={selectedEl} />}
          {selectedEl.type === "shape" && <ShapeProperties el={selectedEl} />}
          {(selectedEl.type === "heading" || selectedEl.type === "text") && (
            <PropSlider
              label="Opacity"
              value={selectedEl.props?.opacity ?? 100}
              min={0}
              max={100}
              onChange={(v) => actions.updateProps({ id: selectedEl.id, props: { opacity: v } })}
              onPreview={(v) => actions.previewProps({ id: selectedEl.id, props: { opacity: v } })}
            />
          )}
          {(question || selectedEl.type === "leaderboard" || selectedEl.type === "qrcode") && (
            <StyleSection el={selectedEl} />
          )}
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-3">
      <Section title="Elements">
        <div className="grid grid-cols-2 gap-1.5">
          <Tile icon={<HeadingIcon />} label="Heading" onClick={() => actions.addElement("heading")} disabled={!activeSlideId} />
          <Tile icon={<AlignLeftIcon />} label="Text" onClick={() => actions.addElement("text")} disabled={!activeSlideId} />
          <Tile icon={<ImageIcon />} label="Image" onClick={() => actions.addElement("image")} disabled={!activeSlideId} />
          <Tile icon={<SquareIcon />} label="Shape" onClick={() => actions.addElement("shape")} disabled={!activeSlideId} />
        </div>
      </Section>

      <Section title="Ask the audience">
        <div className="-mx-2 flex flex-col">
          <Row icon={<BarChart3Icon />} title="Poll" body="Votes, then live results" onClick={() => actions.addQuestion("poll")} />
          <Row icon={<CircleCheckIcon />} title="Quiz" body="One right answer, points for speed" onClick={() => actions.addQuestion("quiz")} />
          <Row icon={<CloudIcon />} title="Word cloud" body="Short answers grow into a cloud" onClick={() => actions.addQuestion("wordcloud")} />
        </div>
        <p className="text-2xs leading-relaxed text-fg-muted">
          Each question adds its own slides: question, voting and results. Turn steps off in the bar under the question.
        </p>
      </Section>

      <Section title="On this slide">
        <div className="-mx-2 flex flex-col">
          <Row
            icon={<QrCodeIcon />}
            title="Join QR code"
            body="Phones scan it to join"
            onClick={() => actions.addElement("qrcode")}
            disabled={!activeSlideId || hasInteractiveElement}
          />
          <Row
            icon={<TrophyIcon />}
            title="Leaderboard"
            body="Top quiz scores so far"
            onClick={() => actions.addElement("leaderboard")}
            disabled={!activeSlideId || hasInteractiveElement}
          />
        </div>
      </Section>
    </div>
  );
}
