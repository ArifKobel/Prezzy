import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowLeftIcon, ArrowRightIcon, CloudOffIcon, LayersIcon, MoreHorizontalIcon, PencilIcon, PlayIcon, PlusIcon, PresentationIcon } from "lucide-react";
import { Avatar, AvatarGroup } from "./avatar";
import { Badge } from "./badge";
import { Button } from "./button";
import { Card, CardHeader, CardTitle, Island, Panel, PanelRow, Tile } from "./card";
import { Select, SelectContent, SelectItem, SelectTrigger } from "./select";
import { Switch } from "./switch";
import { EmptyState } from "./empty-state";
import { Kbd } from "./kbd";
import { Separator } from "./separator";

const meta = {
  title: "Components/Display",
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Badges: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="success">Saved</Badge>
        <Badge icon={<PencilIcon />}>Unsaved</Badge>
        <Badge icon={<CloudOffIcon />}>Offline</Badge>
        <Badge tone="info">Shared</Badge>
        <Badge>Draft</Badge>
        <Badge live />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge value="12">Slides</Badge>
        <Badge value="128">Joined</Badge>
        <Badge value="96%">Answers</Badge>
        <Badge icon={<LayersIcon />} value="12" />
      </div>
      <div className="flex w-64 flex-col divide-y divide-hairline rounded-lg border border-hairline bg-surface px-3">
        {[
          ["Next slide", [<ArrowRightIcon key="r" />]],
          ["Previous slide", [<ArrowLeftIcon key="l" />]],
          ["Command menu", ["Ctrl", "K"]],
          ["Present", ["F5"]],
        ].map(([label, keys]) => (
          <div key={label as string} className="flex h-10 items-center justify-between text-sm">
            {label as string}
            <Kbd keys={keys as React.ReactNode[]} />
          </div>
        ))}
      </div>
    </div>
  ),
};

export const Avatars: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      <Avatar name="Arif Kobel" size="sm" />
      <Avatar name="Arif Kobel" />
      <Avatar name="Arif Kobel" size="lg" />
      <AvatarGroup>
        <Avatar name="Arif Kobel" />
        <Avatar name="Lena Meyer" color="#8a8a87" />
        <Avatar name="Jonas Schmid" color="#c4c4c1" />
      </AvatarGroup>
    </div>
  ),
};

function SlidePreview({ kicker, title, dark = false }: { kicker: string; title: string; dark?: boolean }) {
  return (
    <div
      className={
        dark
          ? "flex size-full flex-col justify-end gap-0.5 bg-fg-strong p-3 text-fg-inverse"
          : "flex size-full flex-col justify-end gap-0.5 bg-recessed p-3"
      }
    >
      <span className="text-[9px] font-medium tracking-wider uppercase opacity-60">{kicker}</span>
      <span className="text-sm leading-tight font-semibold tracking-tight">{title}</span>
    </div>
  );
}

export const Cards: Story = {
  render: () => (
    <div className="flex max-w-4xl flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle>Start something new</CardTitle>
          <Button variant="ghost" size="sm">
            All templates
          </Button>
        </CardHeader>
        <div className="grid grid-cols-4 gap-4">
          <Tile title="Blank deck">
            <div className="flex size-full items-center justify-center bg-surface text-fg">
              <PlusIcon className="size-5" />
            </div>
          </Tile>
          <Tile title="Live quiz">
            <SlidePreview kicker="Quiz" title="What kills a presentation?" />
          </Tile>
          <Tile title="Team poll">
            <SlidePreview kicker="Poll" title="Where do we go next?" dark />
          </Tile>
          <Tile title="Workshop">
            <SlidePreview kicker="Word cloud" title="One word for this year" />
          </Tile>
        </div>
      </Card>
      <div className="grid grid-cols-3 gap-5">
        <Tile
          title="Q3 Kickoff"
          meta="Edited 2h ago"
          action={
            <Button variant="ghost" size="icon-xs" aria-label="More">
              <MoreHorizontalIcon />
            </Button>
          }
        >
          <SlidePreview kicker="Question 2 of 5" title="What kills a presentation?" />
          <Badge live className="absolute top-2 left-2" />
        </Tile>
        <Tile title="Onboarding" meta="Edited 3d ago">
          <SlidePreview kicker="Welcome" title="Your first week" dark />
        </Tile>
      </div>
      <Panel className="max-w-sm" title="Quiz settings" description="Applies to every question in this deck.">
        <PanelRow label="Answer time">
          <Select
            defaultValue="20"
            items={[
              { value: "10", label: "10 s" },
              { value: "20", label: "20 s" },
              { value: "30", label: "30 s" },
            ]}
          >
            <SelectTrigger className="h-8 w-28" />
            <SelectContent>
              <SelectItem value="10">10 s</SelectItem>
              <SelectItem value="20">20 s</SelectItem>
              <SelectItem value="30">30 s</SelectItem>
            </SelectContent>
          </Select>
        </PanelRow>
        <PanelRow label="Show leaderboard" hint="After the last question">
          <Switch defaultChecked />
        </PanelRow>
        <PanelRow label="Anonymous answers">
          <Switch />
        </PanelRow>
      </Panel>
    </div>
  ),
};

export const Islands: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="relative h-80 bg-dots">
      <Island className="absolute top-3 left-3 h-12 pr-1.5 pl-3.5">
        <span className="text-md font-bold tracking-tight">prezzy</span>
        <Separator orientation="vertical" className="mx-2 h-4.5 self-center" />
        <span className="text-sm font-medium">Q3 Kickoff</span>
        <span className="px-2 text-sm text-fg-muted">Saved</span>
        <Button variant="ghost" size="icon-sm" aria-label="More">
          <MoreHorizontalIcon />
        </Button>
      </Island>
      <Island className="absolute top-3 right-3 h-12 gap-2 pr-1.5 pl-2.5">
        <AvatarGroup>
          <Avatar name="Arif Kobel" size="sm" />
          <Avatar name="Lena Meyer" size="sm" color="#8a8a87" />
        </AvatarGroup>
        <Button variant="secondary">
          <PlayIcon className="size-3" />
          Present
        </Button>
        <Button>Share</Button>
      </Island>
    </div>
  ),
};

export const Empty: Story = {
  name: "Empty state",
  render: () => (
    <EmptyState
      className="max-w-xl"
      icon={<PresentationIcon />}
      title="No presentations yet"
      description="Start from a blank deck or try the demo to see how live quizzes work."
      action={
        <div className="flex gap-2">
          <Button variant="secondary">Open demo</Button>
          <Button>New presentation</Button>
        </div>
      }
    />
  ),
};
