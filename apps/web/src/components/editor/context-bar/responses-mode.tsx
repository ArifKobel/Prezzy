import { DropdownMenuSeparator } from "@Prezzy/ui/components/dropdown-menu";
import { useMemo } from "react";
import { useEditorState } from "@/lib/editor/use-editor";
import { deckQuestions } from "@/lib/question";
import { Divider, ModeTitle } from "./bar-primitives";
import { ChoiceMenu } from "./choice-menu";
import { ArrangeItems, DeleteItem, MoreMenu, OpacitySub } from "./more-menu";
import type { ElementModeProps } from "./types";

const NEAREST_QUESTION = "nearest";
const NEAREST_QUESTION_LABEL = "Nearest question";

export function ResponsesMode({ el, props }: ElementModeProps) {
  const slides = useEditorState((state) => state.slides);
  const elements = useEditorState((state) => state.elements);
  const questions = useMemo(() => deckQuestions(slides, elements), [slides, elements]);
  const chosen = questions.find((q) => q.key === el.props?.sourceId);
  const options = [
    { value: NEAREST_QUESTION, label: NEAREST_QUESTION_LABEL },
    ...questions.map((q) => ({ value: q.key, label: <span className="block max-w-72 truncate">{q.label}</span> })),
  ];

  return (
    <>
      <ModeTitle>Answer count</ModeTitle>
      <Divider />
      <ChoiceMenu
        label="Question"
        value={chosen?.key ?? NEAREST_QUESTION}
        valueLabel={chosen?.label ?? NEAREST_QUESTION_LABEL}
        options={options}
        onChange={(value) => props.onUpdateProps(el.id, { sourceId: value === NEAREST_QUESTION ? null : value })}
      />
      <Divider />
      <MoreMenu>
        <ArrangeItems el={el} onReorder={props.onReorder} onDuplicate={props.onDuplicate} />
        <DropdownMenuSeparator />
        <OpacitySub el={el} onUpdateProps={props.onUpdateProps} />
        <DropdownMenuSeparator />
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}
