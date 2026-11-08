import type { Meta, StoryObj } from "@storybook/react-vite";
import { BarChart3Icon, PencilIcon, PlayIcon } from "lucide-react";
import { Checkbox } from "./checkbox";
import { Label } from "./label";
import { Switch } from "./switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

const meta = {
  title: "Components/Controls",
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const CheckboxAndSwitch: Story = {
  name: "Checkbox and switch",
  render: () => (
    <div className="flex w-72 flex-col gap-4">
      <Label>
        <Checkbox defaultChecked />
        Anonymous answers
      </Label>
      <Label>
        <Checkbox />
        Show correct answer
      </Label>
      <Label>
        <Checkbox disabled />
        Disabled
      </Label>
      <div className="h-px bg-hairline" />
      <div className="flex items-center justify-between">
        <Label htmlFor="live">Show live results</Label>
        <Switch id="live" defaultChecked />
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="lb">Leaderboard after quiz</Label>
        <Switch id="lb" />
      </div>
    </div>
  ),
};

export const TabsSegmented: Story = {
  name: "Tabs, segmented",
  render: () => (
    <Tabs defaultValue="edit">
      <TabsList>
        <TabsTrigger value="edit">
          <PencilIcon />
          Edit
        </TabsTrigger>
        <TabsTrigger value="present">
          <PlayIcon />
          Present
        </TabsTrigger>
        <TabsTrigger value="results">
          <BarChart3Icon />
          Results
        </TabsTrigger>
      </TabsList>
      <TabsContent value="edit" className="text-sm text-fg-subtle">
        Edit your slides.
      </TabsContent>
      <TabsContent value="present" className="text-sm text-fg-subtle">
        Run the deck full screen.
      </TabsContent>
      <TabsContent value="results" className="text-sm text-fg-subtle">
        See what the room answered.
      </TabsContent>
    </Tabs>
  ),
};

export const TabsUnderline: Story = {
  name: "Tabs, underline",
  render: () => (
    <Tabs defaultValue="all" className="w-96">
      <TabsList variant="underline" className="w-full">
        <TabsTrigger value="all">All decks</TabsTrigger>
        <TabsTrigger value="mine">Created by me</TabsTrigger>
        <TabsTrigger value="shared">Shared</TabsTrigger>
      </TabsList>
    </Tabs>
  ),
};
