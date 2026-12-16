import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "../ui/button";
import { Surface } from "../ui/layout";
import { SupplementalPanel } from "./supplemental-panel";

const meta = {
  id: "workspace-supplemental-panel",
  title: "05 Interaction patterns/Supplemental panel",
  component: SupplementalPanel,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof SupplementalPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [open, setOpen] = useState(true);
  const [saved, setSaved] = useState(false);
  return (
    <div className="h-96 bg-muted p-4">
      <Button onClick={() => setOpen(true)}>Open record notes</Button>
      {open && (
        <SupplementalPanel
          title="Record notes"
          description="Private contextual notes for this record."
          onClose={() => setOpen(false)}
          actions={
            <Button variant="ghost" size="sm" onClick={() => setSaved(true)}>
              Mark reviewed
            </Button>
          }
        >
          <Surface padding="standard">
            <p>Use the dock without losing your place in the underlying workspace.</p>
            <p role="status">{saved ? "Reviewed" : "Not reviewed"}</p>
          </Surface>
        </SupplementalPanel>
      )}
    </div>
  );
}

export const SharedChromeAndDismissal: Story = {
  args: { title: "Record notes", children: null },
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const panel = canvas.getByRole("region", { name: "Record notes" });
    await expect(panel).toHaveFocus();
    await expect(panel).toHaveTextContent("Private contextual notes for this record.");
    await userEvent.click(canvas.getByRole("button", { name: "Mark reviewed" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Reviewed");
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("region", { name: "Record notes" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Open record notes" }));
    await userEvent.click(canvas.getByRole("button", { name: "Close Record notes" }));
    await expect(canvas.queryByRole("region", { name: "Record notes" })).not.toBeInTheDocument();
  },
};
