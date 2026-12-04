import { DropdownMenuItem, DropdownMenuSeparator } from "@Prezzy/ui/components/dropdown-menu";
import { Spinner } from "@Prezzy/ui/components/spinner";
import { cn } from "@Prezzy/ui/lib/utils";
import { ImageOffIcon, LinkIcon, UploadIcon } from "lucide-react";
import { Divider, chipClass } from "./bar-primitives";
import { type Choice, ChoiceMenu } from "./choice-menu";
import { CornersMenu } from "./corners-menu";
import { ArrangeItems, DeleteItem, FlipItems, MoreMenu, OpacitySub } from "./more-menu";
import type { ElementModeProps } from "./types";

const FIT_CHOICES: Choice[] = [
  { value: "cover", label: "Fill frame" },
  { value: "contain", label: "Fit inside" },
  { value: "fill", label: "Stretch" },
];

export function ImageMode({ el, props }: ElementModeProps) {
  const src = el.props?.src;
  const uploading = props.uploadingImageId === el.id;
  const fit = el.props?.objectFit ?? "cover";

  return (
    <>
      {uploading ? (
        <span className={cn(chipClass(), "text-fg-subtle hover:bg-transparent")}>
          <Spinner className="size-3.5" /> Uploading
        </span>
      ) : (
        <button type="button" onClick={() => props.onUploadImage(el.id)} className={chipClass()}>
          <UploadIcon className="size-3.5" />
          {src ? "Replace" : "Upload"}
        </button>
      )}
      <button type="button" onClick={() => props.onImageFromLink(el.id, src)} className={chipClass()}>
        <LinkIcon className="size-3.5" />
        From link
      </button>
      {src && (
        <>
          <Divider />
          <ChoiceMenu
            label="Fit"
            value={fit}
            valueLabel={FIT_CHOICES.find((f) => f.value === fit)?.label ?? fit}
            options={FIT_CHOICES}
            onChange={(value) => props.onUpdateProps(el.id, { objectFit: value })}
          />
        </>
      )}
      <CornersMenu el={el} onUpdateProps={props.onUpdateProps} />
      <Divider />
      <MoreMenu>
        <ArrangeItems el={el} onReorder={props.onReorder} onDuplicate={props.onDuplicate} />
        <DropdownMenuSeparator />
        <FlipItems el={el} onUpdateProps={props.onUpdateProps} />
        <OpacitySub el={el} onUpdateProps={props.onUpdateProps} />
        <DropdownMenuSeparator />
        {src && (
          <DropdownMenuItem onClick={() => props.onUpdateProps(el.id, { src: "" })}>
            <ImageOffIcon /> Remove image
          </DropdownMenuItem>
        )}
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}
