import { DropdownMenuSeparator } from "@Prezzy/ui/components/dropdown-menu";
import { ShapeIcon } from "@/components/editor/editor-ui";
import { SHAPE_TYPES } from "@/components/slide-canvas";
import { themeColorValue } from "@/lib/theme-tokens";
import { Divider } from "./bar-primitives";
import { ChoiceMenu } from "./choice-menu";
import { CornersMenu } from "./corners-menu";
import { ArrangeItems, DeleteItem, FlipItems, MoreMenu, OpacitySub } from "./more-menu";
import { ColorPopover } from "./swatch-picker";
import { shapeSwatches } from "./swatches";
import type { ThemedModeProps } from "./types";

const SHAPE_CHOICES = SHAPE_TYPES.map((s) => ({
  value: s.id,
  label: (
    <span className="flex items-center gap-2">
      <ShapeIcon type={s.id} className="size-3.5" />
      {s.label}
    </span>
  ),
}));

export function ShapeMode({ el, props, theme }: ThemedModeProps) {
  const shapeType = el.props?.shapeType ?? "rectangle";
  const shapeLabel = SHAPE_TYPES.find((s) => s.id === shapeType)?.label ?? "Shape";
  const color = el.props?.color;
  const shown = themeColorValue(color, theme) ?? theme.surface;

  return (
    <>
      <ChoiceMenu
        value={shapeType}
        valueLabel={
          <span className="flex items-center gap-1.5">
            <ShapeIcon type={shapeType} className="size-3.5" />
            {shapeLabel}
          </span>
        }
        options={SHAPE_CHOICES}
        onChange={(value) => props.onUpdateProps(el.id, { shapeType: value })}
      />
      <Divider />
      <ColorPopover
        label="Fill"
        caption="Fill"
        swatches={shapeSwatches(theme)}
        current={color}
        shown={shown}
        onPick={(value) => props.onUpdateProps(el.id, { color: value })}
      />
      {shapeType === "rectangle" && <CornersMenu el={el} onUpdateProps={props.onUpdateProps} />}
      <Divider />
      <MoreMenu>
        <ArrangeItems el={el} onReorder={props.onReorder} onDuplicate={props.onDuplicate} />
        <DropdownMenuSeparator />
        <FlipItems el={el} onUpdateProps={props.onUpdateProps} />
        <OpacitySub el={el} onUpdateProps={props.onUpdateProps} />
        <DropdownMenuSeparator />
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}
