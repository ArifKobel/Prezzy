import type { Meta, StoryObj } from "@storybook/react-vite";
import { toast } from "sonner";
import { Banner } from "./banner";
import { Button } from "./button";
import { Skeleton } from "./skeleton";
import { Toaster } from "./sonner";
import { Spinner } from "./spinner";

const meta = {
  title: "Components/Feedback",
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Banners: Story = {
  render: () => (
    <div className="flex max-w-lg flex-col gap-3">
      <Banner tone="info">Your audience joins at prezzy.app with code Q7U7KC.</Banner>
      <Banner tone="success" title="Deck published">
        Everyone with the link can view it.
      </Banner>
      <Banner
        tone="warning"
        title="You are offline"
        action={
          <Button variant="secondary" size="sm">
            Retry
          </Button>
        }
      >
        Changes sync when you reconnect.
      </Banner>
      <Banner tone="danger" title="Could not start session">
        The server did not respond. Try again in a moment.
      </Banner>
    </div>
  ),
};

export const Loading: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-3 text-sm text-fg-subtle">
        <Spinner />
        Loading presentations
      </div>
      <div className="grid max-w-3xl grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="overflow-hidden rounded-xl border border-hairline bg-surface">
            <Skeleton className="aspect-video rounded-none" />
            <div className="flex flex-col gap-2 p-4">
              <Skeleton className="h-3.5 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  ),
};

export const Toasts: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Toaster />
      <Button variant="secondary" onClick={() => toast.success("Presentation saved")}>
        Success
      </Button>
      <Button variant="secondary" onClick={() => toast("Link copied to clipboard")}>
        Neutral
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast.error("Could not upload image", { description: "Files must be under 10 MB." })}
      >
        Error
      </Button>
      <Button variant="secondary" onClick={() => toast.loading("Exporting deck")}>
        Loading
      </Button>
    </div>
  ),
};
