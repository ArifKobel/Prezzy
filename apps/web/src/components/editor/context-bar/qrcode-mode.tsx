import { DropdownMenuSeparator } from "@Prezzy/ui/components/dropdown-menu";
import { Divider, ModeTitle } from "./bar-primitives";
import { ArrangeItems, DeleteItem, MoreMenu } from "./more-menu";
import { ColorPopover } from "./swatch-picker";
import { QR_DEFAULT_COLOR, qrSwatches } from "./swatches";
import type { ThemedModeProps } from "./types";

export function QrCodeMode({ el, props, theme }: ThemedModeProps) {
  const current = el.props?.textColor;

  return (
    <>
      <ModeTitle>Join QR code</ModeTitle>
      <Divider />
      <ColorPopover
        label="Code color"
        caption="Color"
        swatches={qrSwatches(theme)}
        current={current}
        shown={current || QR_DEFAULT_COLOR}
        onPick={(value) => props.onUpdateProps(el.id, { textColor: value })}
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
