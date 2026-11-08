import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";
import { Input, Textarea } from "./input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "./select";

const meta = {
  title: "Components/Inputs",
  component: Input,
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof meta>;

export const TextInput: Story = {
  name: "Input",
  render: () => (
    <div className="flex w-72 flex-col gap-3">
      <Input size="sm" placeholder="Small" />
      <Input placeholder="Presentation title" />
      <Input size="lg" placeholder="Join code" />
      <Input disabled value="Disabled" readOnly />
    </div>
  ),
};

export const WithField: Story = {
  name: "Field",
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <Field>
        <FieldLabel>Presentation title</FieldLabel>
        <Input defaultValue="Q3 Kickoff" />
        <FieldDescription>Shown to your audience when they join.</FieldDescription>
      </Field>
      <Field invalid>
        <FieldLabel>Email</FieldLabel>
        <Input defaultValue="lena@" aria-invalid />
        <FieldError match>Enter a valid email address.</FieldError>
      </Field>
      <Field>
        <FieldLabel>Speaker notes</FieldLabel>
        <Textarea placeholder="What do you want to say on this slide?" />
      </Field>
    </div>
  ),
};

export const SelectInput: Story = {
  name: "Select",
  render: () => (
    <div className="w-60">
      <Select
        defaultValue="20"
        items={[
          { value: "10", label: "10 seconds" },
          { value: "20", label: "20 seconds" },
          { value: "30", label: "30 seconds" },
          { value: "60", label: "1 minute" },
        ]}
      >
        <SelectTrigger placeholder="Answer time" />
        <SelectContent>
          <SelectItem value="10">10 seconds</SelectItem>
          <SelectItem value="20">20 seconds</SelectItem>
          <SelectItem value="30">30 seconds</SelectItem>
          <SelectItem value="60">1 minute</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};
