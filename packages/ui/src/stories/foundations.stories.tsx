import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Foundations",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const groups: Array<{ title: string; note: string; tokens: Array<[string, string]> }> = [
  {
    title: "Surfaces",
    note: "Layered from the outside in. Canvas sits behind everything, surface is the default card and control fill.",
    tokens: [
      ["canvas", "Page and editor background"],
      ["surface", "Cards, islands, inputs"],
      ["elevated", "Card footers, raised areas"],
      ["recessed", "Segmented control track, wells"],
      ["tint", "Hover fill"],
      ["tint-strong", "Pressed fill, switch track"],
      ["contrast", "Inverted fill, tooltips"],
    ],
  },
  {
    title: "Text",
    note: "Named by role. Subtle passes 4.5:1 on surface; muted is for disabled and decorative text only.",
    tokens: [
      ["fg-strong", "Headlines"],
      ["fg", "Body text"],
      ["fg-subtle", "Descriptions, secondary labels"],
      ["fg-muted", "Disabled, meta"],
      ["fg-inverse", "Text on contrast"],
    ],
  },
  {
    title: "Lines",
    note: "Hairline separates flat surfaces. Line defines the edge of controls.",
    tokens: [
      ["hairline", "Dividers, card borders"],
      ["line", "Input and button borders"],
    ],
  },
  {
    title: "Brand",
    note: "Used sparingly: selection, live state, the one thing that should catch the eye.",
    tokens: [
      ["brand", "Selection, live dot"],
      ["brand-fg", "Brand text on light fills"],
      ["brand-tint", "Brand badge fill"],
    ],
  },
  {
    title: "Status",
    note: "Solid for icons and dots, tint for backgrounds behind text.",
    tokens: [
      ["info", "Info"],
      ["success", "Success"],
      ["warning", "Warning"],
      ["danger", "Error, destructive"],
      ["info-tint", "Info background"],
      ["success-tint", "Success background"],
      ["warning-tint", "Warning background"],
      ["danger-tint", "Danger background"],
    ],
  },
];

function Page({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas px-10 py-10 text-fg">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {children}
      </div>
    </div>
  );
}

export const Colors: Story = {
  render: () => (
    <Page title="Colors">
      {groups.map((group) => (
        <section key={group.title} className="flex flex-col gap-3">
          <div>
            <h2 className="text-lg font-semibold">{group.title}</h2>
            <p className="text-sm text-fg-subtle">{group.note}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {group.tokens.map(([token, use]) => (
              <div key={token} className="overflow-hidden rounded-lg border border-hairline bg-surface">
                <div className="h-16 border-b border-hairline" style={{ background: `var(--${token})` }} />
                <div className="px-3 py-2">
                  <p className="font-mono text-xs font-medium">{token}</p>
                  <p className="text-xs text-fg-subtle">{use}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </Page>
  ),
};

const scale: Array<[string, string, string]> = [
  ["text-5xl", "52 / 56", "Landing headline"],
  ["text-4xl", "38 / 44", "Page title"],
  ["text-3xl", "30 / 36", "Section title"],
  ["text-2xl", "24 / 30", "Dialog hero"],
  ["text-xl", "20 / 28", "Card title, large"],
  ["text-lg", "17 / 24", "Dialog title"],
  ["text-md", "15 / 22", "Lead text"],
  ["text-base", "14 / 20", "Default body"],
  ["text-sm", "13 / 18", "Controls, editor UI"],
  ["text-xs", "12 / 16", "Descriptions, badges"],
  ["text-2xs", "11 / 14", "Shortcuts, meta"],
];

export const Typography: Story = {
  render: () => (
    <Page title="Typography">
      <p className="max-w-xl text-sm text-fg-subtle">
        Inter for all interface text. Headlines use semibold with tight tracking, controls default to text-sm
        and font-medium.
      </p>
      <div className="divide-y divide-hairline rounded-xl border border-hairline bg-surface">
        {scale.map(([cls, size, use]) => (
          <div key={cls} className="flex items-baseline gap-6 px-5 py-4">
            <span className="w-24 shrink-0 font-mono text-xs text-fg-subtle">{cls}</span>
            <span className="w-16 shrink-0 text-xs text-fg-muted tabular-nums">{size}</span>
            <span className={`${cls} flex-1 truncate font-semibold tracking-tight`}>Slides that talk back</span>
            <span className="hidden w-40 shrink-0 text-right text-xs text-fg-subtle md:block">{use}</span>
          </div>
        ))}
      </div>
    </Page>
  ),
};

export const RadiusAndShadow: Story = {
  name: "Radius and shadow",
  render: () => (
    <Page title="Radius and shadow">
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Radius</h2>
        <div className="flex flex-wrap gap-4">
          {[
            ["rounded-xs", "4", "Checkbox, kbd"],
            ["rounded-sm", "6", "Menu items, tabs"],
            ["rounded-md", "8", "Buttons, inputs"],
            ["rounded-lg", "10", "Islands, popovers"],
            ["rounded-xl", "12", "Cards, dialogs"],
          ].map(([cls, px, use]) => (
            <div key={cls} className="flex flex-col gap-2">
              <div className={`${cls} size-24 border border-line bg-surface`} />
              <p className="font-mono text-xs">{cls} ({px}px)</p>
              <p className="text-xs text-fg-subtle">{use}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Shadow</h2>
        <div className="flex flex-wrap gap-6 rounded-xl bg-dots p-8">
          {[
            ["shadow-xs", "Islands, buttons"],
            ["shadow-sm", "Switch thumb, tabs"],
            ["shadow-md", "Menus, popovers, toasts"],
            ["shadow-lg", "Dialogs"],
          ].map(([cls, use]) => (
            <div key={cls} className={`${cls} flex size-32 flex-col justify-end rounded-lg bg-surface p-3`}>
              <p className="font-mono text-xs">{cls}</p>
              <p className="text-xs text-fg-subtle">{use}</p>
            </div>
          ))}
        </div>
      </section>
    </Page>
  ),
};
