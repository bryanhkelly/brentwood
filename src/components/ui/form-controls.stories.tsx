import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Field } from "./field";
import { Input } from "./input";
import { Label } from "./label";
import { Select } from "./select";
import { Textarea } from "./textarea";

const meta = { id: "foundations-form-controls", title: "02 Primitives/Form controls" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="grid max-w-xl gap-5 bg-background p-6">
      <div className="space-y-2">
        <Label htmlFor="story-school">School and program</Label>
        <Select id="story-school" defaultValue="high-school">
          <option value="high-school">CAN High School</option>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="story-name">Student legal first name</Label>
        <Input id="story-name" placeholder="Enter a legal first name" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="story-notes">Review notes</Label>
        <Textarea id="story-notes" placeholder="Add a concise note" />
      </div>
    </div>
  ),
};

export const Validation: Story = {
  render: () => (
    <div className="max-w-xl space-y-2 bg-background p-6">
      <Label htmlFor="story-grade">Entering grade level</Label>
      <Input id="story-grade" defaultValue="Grade nine" aria-invalid="true" aria-describedby="story-grade-error" />
      <p id="story-grade-error" role="alert" className="text-sm text-destructive">
        Enter a grade using the school's configured grade levels.
      </p>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="max-w-xl space-y-2 bg-background p-6">
      <Label htmlFor="story-disabled">Program</Label>
      <Input id="story-disabled" disabled value="Available after school selection" readOnly />
    </div>
  ),
};

export const ReadOnlyAndDisabled: Story = {
  render: () => (
    <div className="grid max-w-xl gap-4">
      <Field label="Recorded reference" description="Assigned by the system.">
        <Input readOnly defaultValue="REF-2048" />
      </Field>
      <Field label="Recorded notes">
        <Textarea readOnly defaultValue="Previously recorded information." />
      </Field>
      <Field label="Unavailable action">
        <Input disabled defaultValue="Not available" />
      </Field>
      <Field label="Editable name">
        <Input defaultValue="Example" />
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const reference = canvas.getByRole("textbox", { name: "Recorded reference" });
    const notes = canvas.getByRole("textbox", { name: "Recorded notes" });
    await expect(reference).not.toBeDisabled();
    await expect(reference).toHaveAttribute("readonly");
    reference.focus();
    await expect(reference).toHaveFocus();
    await userEvent.keyboard("changed");
    await expect(reference).toHaveValue("REF-2048");
    await userEvent.tab();
    await expect(notes).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("textbox", { name: "Editable name" })).toHaveFocus();
    await expect(canvas.getByRole("textbox", { name: "Unavailable action" })).toBeDisabled();
  },
};
