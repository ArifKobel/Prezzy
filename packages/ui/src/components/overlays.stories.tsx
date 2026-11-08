import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CopyIcon,
  LogOutIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlayIcon,
  SettingsIcon,
  Trash2Icon,
  TypeIcon,
} from "lucide-react";
import { Button } from "./button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { Field, FieldLabel } from "./field";
import { Input } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Switch } from "./switch";
import { Tooltip } from "./tooltip";

const meta = {
  title: "Components/Overlays",
  parameters: { layout: "centered" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const DialogStory: Story = {
  name: "Dialog",
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button />}>Rename deck</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename presentation</DialogTitle>
          <DialogDescription>The new name is visible to everyone you shared it with.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <Field>
            <FieldLabel>Title</FieldLabel>
            <Input defaultValue="Q3 Kickoff" autoFocus />
          </Field>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const Menu: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="secondary" size="icon" aria-label="More" />}>
        <MoreHorizontalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Q3 Kickoff</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuItem>
          <PencilIcon />
          Rename
          <DropdownMenuShortcut>F2</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <CopyIcon />
          Duplicate
          <DropdownMenuShortcut>Ctrl D</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <SettingsIcon />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Trash2Icon />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const PopoverStory: Story = {
  name: "Popover",
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>
        <TypeIcon />
        Text options
      </PopoverTrigger>
      <PopoverContent className="flex flex-col gap-3">
        <p className="text-sm font-semibold">Text</p>
        <div className="flex items-center justify-between text-sm">
          Auto-fit to box
          <Switch defaultChecked />
        </div>
        <div className="flex items-center justify-between text-sm">
          Show on all slides
          <Switch />
        </div>
      </PopoverContent>
    </Popover>
  ),
};

export const TooltipStory: Story = {
  name: "Tooltip",
  render: () => (
    <div className="flex gap-2">
      <Tooltip content="Present" shortcut="F5">
        <Button size="icon" variant="secondary" aria-label="Present">
          <PlayIcon />
        </Button>
      </Tooltip>
      <Tooltip content="Sign out" side="bottom">
        <Button size="icon" variant="ghost" aria-label="Sign out">
          <LogOutIcon />
        </Button>
      </Tooltip>
    </div>
  ),
};
