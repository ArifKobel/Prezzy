import { DropdownMenuItem, DropdownMenuSeparator } from "@Prezzy/ui/components/dropdown-menu";
import { Link2OffIcon, LinkIcon } from "lucide-react";
import { BarPopover } from "./bar-popover";
import { Divider, ModeTitle } from "./bar-primitives";
import { CornersMenu } from "./corners-menu";
import { LinkForm, type LinkFormCopy } from "./link-form";
import { ArrangeItems, DeleteItem, MoreMenu } from "./more-menu";
import type { ElementModeProps } from "./types";

interface LinkElementModeProps extends ElementModeProps {
  title: string;
  linkLabel: string;
  copy: LinkFormCopy;
  normalize: (input: string) => string | null;
}

export function LinkElementMode({ el, props, title, linkLabel, copy, normalize }: LinkElementModeProps) {
  const src = el.props?.src ?? "";

  return (
    <>
      <ModeTitle>{title}</ModeTitle>
      <Divider />
      <BarPopover label={linkLabel} trigger={<><LinkIcon className="size-3.5" />{linkLabel}</>}>
        {(close) => (
          <LinkForm
            value={src}
            copy={copy}
            normalize={normalize}
            onCommit={(next) => props.onUpdateProps(el.id, { src: next })}
            close={close}
          />
        )}
      </BarPopover>
      <CornersMenu el={el} onUpdateProps={props.onUpdateProps} />
      <Divider />
      <MoreMenu>
        <ArrangeItems el={el} onReorder={props.onReorder} onDuplicate={props.onDuplicate} />
        <DropdownMenuSeparator />
        {src && (
          <DropdownMenuItem onClick={() => props.onUpdateProps(el.id, { src: "" })}>
            <Link2OffIcon /> Remove link
          </DropdownMenuItem>
        )}
        <DeleteItem el={el} onDelete={props.onDelete} />
      </MoreMenu>
    </>
  );
}
