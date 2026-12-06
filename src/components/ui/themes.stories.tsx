import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  Button,
  Field,
  Input,
  ProgressBar,
  Stack,
  StatusBadge,
  Surface,
  Typography,
  WorkspaceNotice,
} from "../../index";

const meta = { title: "01 Foundations/Themes and density", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Sample({ name }: { name: string }) {
  return (
    <Surface className="min-w-0">
      <Stack>
        <Typography as="h3" variant="subheading">
          {name}
        </Typography>
        <Field label={name + " learner name"}>
          <Input defaultValue="Jordan Ellis" />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button>Save</Button>
          <Button variant="outline">Cancel</Button>
          <StatusBadge tone="success">Enrolled</StatusBadge>
        </div>
        <ProgressBar label={name + " completion"} value={60} />
        <WorkspaceNotice tone="attention">Two records need review.</WorkspaceNotice>
      </Stack>
    </Surface>
  );
}

/** Themes and density are attributes, normally set once on <html>. They also work on a subtree. */
export const SideBySide: Story = {
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <div data-theme="light" data-testid="light" className="bg-background p-4 text-foreground">
        <Sample name="Light" />
      </div>
      <div data-theme="dark" data-testid="dark" className="bg-background p-4 text-foreground">
        <Sample name="Dark" />
      </div>
      <div data-density="compact" data-testid="compact" className="bg-background p-4 text-foreground">
        <Sample name="Compact" />
      </div>
      <div data-density="standard" data-testid="standard" className="bg-background p-4 text-foreground">
        <Sample name="Standard" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const background = (id: string) => getComputedStyle(canvas.getByTestId(id)).backgroundColor;
    await expect(background("dark")).not.toBe(background("light"));
    const height = (name: string) =>
      canvas.getByRole("textbox", { name: name + " learner name" }).getBoundingClientRect().height;
    await expect(height("Compact")).toBeLessThan(height("Standard"));
  },
};
