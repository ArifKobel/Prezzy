import { DropdownMenuSeparator } from "@Prezzy/ui/components/dropdown-menu";
import { COUNTDOWN_CHOICES, countdownSeconds, formatCountdown } from "@/lib/countdown";
import { Divider, ModeTitle } from "./bar-primitives";
import { ChoiceMenu } from "./choice-menu";
import { ArrangeItems, DeleteItem, MoreMenu, OpacitySub } from "./more-menu";
import type { ElementModeProps } from "./types";

export function CountdownMode({ el, props }: ElementModeProps) {
  const seconds = countdownSeconds(el.props?.seconds);
  const choices = COUNTDOWN_CHOICES.includes(seconds) ? COUNTDOWN_CHOICES : [...COUNTDOWN_CHOICES, seconds].sort((a, b) => a - b);

  return (
    <>
      <ModeTitle>Countdown</ModeTitle>
      <Divider />
      <ChoiceMenu
        label="Duration"
        value={String(seconds)}
        valueLabel={<span className="tabular-nums">{formatCountdown(seconds)}</span>}
        options={choices.map((n) => ({ value: String(n), label: <span className="tabular-nums">{formatCountdown(n)}</span> }))}
        onChange={(value) => props.onUpdateProps(el.id, { seconds: Number(value) })}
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
