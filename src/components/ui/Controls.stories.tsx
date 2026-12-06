import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { Input } from "./input";
import { Label } from "./label";
import { Textarea } from "./textarea";
const meta = { id: "03-components-controls", title: "02 Primitives/Control gallery", component: Button } satisfies Meta<
  typeof Button
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Actions: Story = {
  args: { children: "Save changes" },
  render: () => (
    <div className="flex flex-wrap gap-3 p-6">
      <Button>Save changes</Button>
      <Button variant="outline">Cancel</Button>
      <Button variant="destructive">Delete record</Button>
      <Button loading loadingLabel="Saving">
        Save
      </Button>
      <Button disabled>Unavailable</Button>
    </div>
  ),
};
export const Fields: Story = {
  args: { children: "Save" },
  render: () => (
    <form className="grid max-w-lg gap-4 p-6" onSubmit={(e) => e.preventDefault()}>
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" />
      </div>
      <div>
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" />
      </div>
      <Button type="submit">Save changes</Button>
    </form>
  ),
};
