import { DropdownMenuSeparator } from "@Prezzy/ui/components/dropdown-menu";
import { Divider, ModeTitle } from "./bar-primitives";
import { ArrangeItems, DeleteItem, MoreMenu } from "./more-menu";
import { ColorPopover } from "./swatch-picker";
import { accentSwatches } from "./swatches";
import type { ThemedModeProps } from "./types";

export function LeaderboardMode({ el, props, theme }: ThemedModeProps) {
  const current = el.props?.accentColor;

  return (
    <>
      <ModeTitle>Leaderboard</ModeTitle>
      <Divider />
      <ColorPopover
        label="Accent color"
        caption="Accent"
        swatches={accentSwatches(theme)}
        current={current}
        shown={current || theme.accent}
        onPick={(value) => props.onUpdateProps(el.id, { accentColor: value })}
      />
      <Divider />
      <MoreMenu>
        <ArrangeItems el={el} onReorder={props.onReorder} />
        <DropdownMenuSeparator />
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}
