import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlayIcon, PlusIcon, Share2Icon, Trash2Icon } from "lucide-react";
import { Button } from "./button";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Present", variant: "primary", size: "md", loading: false, disabled: false },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "ghost", "brand", "danger", "danger-soft", "link"],
    },
    size: { control: "select", options: ["xs", "sm", "md", "lg", "icon-xs", "icon-sm", "icon", "icon-lg"] },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button>
        <PlayIcon />
        Present
      </Button>
      <Button variant="secondary">
        <PlusIcon />
        New slide
      </Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="brand">Go live</Button>
      <Button variant="danger-soft">
        <Trash2Icon />
        Delete
      </Button>
      <Button variant="danger">Delete deck</Button>
      <Button variant="link">Learn more</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {(["xs", "sm", "md", "lg"] as const).map((size) => (
        <div key={size} className="flex items-center gap-2">
          <span className="w-8 font-mono text-xs text-fg-subtle">{size}</span>
          <Button size={size}>Present</Button>
          <Button size={size} variant="secondary">
            Share
          </Button>
          <Button size={size} variant="ghost">
            Cancel
          </Button>
        </div>
      ))}
      <div className="flex items-center gap-2">
        <span className="w-8 font-mono text-xs text-fg-subtle">icon</span>
        <Button size="icon-sm" variant="ghost" aria-label="Add">
          <PlusIcon />
        </Button>
        <Button size="icon" variant="secondary" aria-label="Share">
          <Share2Icon />
        </Button>
        <Button size="icon-lg" aria-label="Present">
          <PlayIcon />
        </Button>
      </div>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button loading>Saving</Button>
      <Button variant="secondary" loading>
        Saving
      </Button>
      <Button disabled>Disabled</Button>
      <Button variant="secondary" disabled>
        Disabled
      </Button>
    </div>
  ),
};
