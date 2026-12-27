import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Download } from "lucide-react";
import {
  Button,
  Field,
  Input,
  HelpPopover,
  Tooltip,
  MetricCard,
  Stack,
  ProductNavigation,
  ProductIcon,
} from "../../index";

const meta = { title: "02 Primitives/Contextual help", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [exports, setExports] = useState(0);
  return (
    <main className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold">Contextual help</h1>
      <Stack>
        <Tooltip content="Download a copy of the current report.">
          <Button variant="outline" size="icon" aria-label="Export report" onClick={() => setExports((n) => n + 1)}>
            <Download aria-hidden="true" />
          </Button>
        </Tooltip>
        <p role="status">Exports: {exports}</p>
        <div className="relative">
          <MetricCard label="Active learners" value="1,248" />
          <HelpPopover title="Active learners" className="absolute right-2 top-2">
            <p>Distinct learners with an active enrollment during the selected reporting period.</p>
          </HelpPopover>
        </div>
        <Field
          label="Enrollment capacity"
          description="Enter a whole number of seats."
          help={{
            title: "Enrollment capacity",
            content: <p>Maximum number of learners who can enroll in this Class.</p>,
          }}
        >
          <Input type="number" defaultValue={30} />
        </Field>
        <Button variant="outline">Continue</Button>
      </Stack>
    </main>
  );
}
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const trigger = c.getByRole("button", { name: "Export report" });
    await userEvent.hover(trigger);
    await expect(await c.findByRole("tooltip")).toHaveTextContent("Download a copy");
    await userEvent.unhover(trigger);
    await waitFor(() => expect(c.queryByRole("tooltip")).not.toBeInTheDocument());
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(await c.findByRole("tooltip")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(c.queryByRole("tooltip")).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
    await userEvent.click(trigger);
    await expect(c.getByRole("status")).toHaveTextContent("Exports: 1");
    const help = c.getByRole("button", { name: "Help: Active learners" });
    await userEvent.click(help);
    const dialog = await c.findByRole("dialog", { name: "Active learners" });
    await expect(dialog).toBeVisible();
    await waitFor(() => expect(help).toHaveAttribute("aria-expanded", "true"));
    await waitFor(() => expect(within(dialog).getByRole("button", { name: "Close help" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog).not.toBeVisible());
    await expect(help).toHaveFocus();
    // The browser opens the popover before the component can place it; it must not show until placed.
    // Read synchronously: the popover's own toggle event places and reveals it a task later.
    help.click();
    const opened = { open: dialog.matches(":popover-open"), display: getComputedStyle(dialog).display };
    await expect(opened).toEqual({ open: true, display: "none" });
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(dialog.style.top).not.toBe("");
    await expect(within(dialog).getByRole("button", { name: "Close help" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog).not.toBeVisible());
    const fieldHelp = c.getByRole("button", { name: "Help: Enrollment capacity" });
    await userEvent.click(fieldHelp);
    await expect(await c.findByRole("dialog", { name: "Enrollment capacity" })).toBeVisible();
    await userEvent.click(c.getByRole("spinbutton", { name: "Enrollment capacity" }));
    await waitFor(() => expect(c.queryByRole("dialog", { name: "Enrollment capacity" })).not.toBeInTheDocument());
    await expect(c.getByText("Enter a whole number of seats.")).toBeVisible();
    await expect(c.getByRole("spinbutton", { name: "Enrollment capacity" })).toHaveAccessibleDescription(
      "Enter a whole number of seats.",
    );
  },
};
export const VisualReview: Story = { render: () => <Example /> };

export const CollapsedNavigation: Story = {
  render: () => (
    <main className="max-w-sm">
      <h1>Collapsed navigation</h1>
      <div className="w-16">
        <ProductNavigation
          collapsed
          groups={[
            {
              id: "work",
              items: [{ id: "classes", label: "Classes", href: "#classes", icon: <ProductIcon name="class" /> }],
            },
          ]}
        />
      </div>
    </main>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const link = c.getByRole("link", { name: "Classes" });
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(await c.findByRole("tooltip")).toHaveTextContent("Classes");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(c.queryByRole("tooltip")).not.toBeInTheDocument());
    await expect(link).toHaveFocus();
    await expect(link).toHaveAttribute("href", "#classes");
  },
};
