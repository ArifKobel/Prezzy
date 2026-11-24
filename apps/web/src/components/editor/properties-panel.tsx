import type { SlideElement } from "@Prezzy/shared";
import { Button } from "@Prezzy/ui/components/button";
import { Trash2Icon, XIcon } from "lucide-react";
import { PropSlider } from "@/components/editor/editor-ui";
import { ImageProperties } from "@/components/editor/properties/image-properties";
import { PositionSection } from "@/components/editor/properties/position-section";
import { QuestionProperties } from "@/components/editor/properties/question-properties";
import { ShapeProperties } from "@/components/editor/properties/shape-properties";
import { StyleSection } from "@/components/editor/properties/style-section";
import { useEditorActions } from "@/lib/editor/editor-context";
import { isQuestion, QUESTION_KIND_LABEL } from "@/lib/question";

const TYPE_LABEL: Record<string, string> = {
  heading: "Heading",
  text: "Text",
  image: "Image",
  shape: "Shape",
  leaderboard: "Leaderboard",
  qrcode: "Join QR code",
};

export function PropertiesPanel({ selectedEl }: { selectedEl: SlideElement }) {
  const actions = useEditorActions();
  const question = isQuestion(selectedEl);
    return (
      <>
        <div className="flex h-11 shrink-0 items-center gap-1 border-b border-hairline px-2">
          <span className="flex-1 pl-1 text-sm font-medium text-fg-strong">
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
          <Button variant="ghost" size="icon" className="size-7" onClick={actions.deselect} aria-label="Close" title="Close (Esc)">
            <XIcon />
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
