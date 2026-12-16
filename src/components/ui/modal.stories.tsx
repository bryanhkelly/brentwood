import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "./button";
import { Modal } from "./modal";

const meta = {
  id: "foundations-modal",
  title: "02 Primitives/Modal",
  parameters: { layout: "centered" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function ModalExample({ long = false, sheet = false }: { long?: boolean; sheet?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-background p-6 text-foreground">
      <Button onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
        Open review dialog
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Example review dialog"
        description="This example does not grant approval or save records."
        presentation={sheet ? "sheet" : "dialog"}
        footer={
          <div className="flex flex-wrap justify-end gap-3">
            <Button onClick={() => setOpen(false)}>Done</Button>
            <Button disabled>Unavailable action</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <p>Review the draft before continuing.</p>
          {long &&
            Array.from({ length: 18 }, (_, index) => (
              <p key={index}>
                Long-form review paragraph {index + 1}. The body scrolls while the title and actions remain available.
              </p>
            ))}
          <Button className="invisible" onClick={() => setOpen(false)}>
            Hidden action
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export const KeyboardAndDismissal: Story = {
  render: () => <ModalExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open review dialog" }));
    const dialog = await canvas.findByRole("dialog", { name: "Example review dialog" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleDescription("This example does not grant approval or save records.");
    const first = within(dialog).getByRole("button", { name: "Close Example review dialog" });
    const last = within(dialog).getByRole("button", { name: "Unavailable action" });
    // Disabled controls do not participate in the focus loop; Done is the last available action.
    const done = within(dialog).getByRole("button", { name: "Done" });
    dialog.focus();
    await userEvent.tab();
    await expect(first).toHaveFocus();
    dialog.focus();
    await userEvent.tab({ shift: true });
    await expect(done).toHaveFocus();
    done.focus();
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(done).toHaveFocus();
    await expect(last).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "Open review dialog" })).toHaveFocus();
    await expect(canvas.queryByRole("dialog", { name: "Example review dialog" })).not.toBeInTheDocument();
  },
};

export const LongContentKeepsActionsAvailable: Story = {
  render: () => <ModalExample long />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open review dialog" }));
    const dialog = await canvas.findByRole("dialog", { name: "Example review dialog" });
    const body = within(dialog).getByText("Review the draft before continuing.").parentElement!.parentElement!;
    const footer = within(dialog).getByRole("button", { name: "Done" }).closest("footer")!;
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    body.scrollTop = body.scrollHeight;
    await expect(footer).toBeVisible();
    await expect(within(dialog).getByRole("heading", { name: "Example review dialog" })).toBeVisible();
  },
};

export const MobileSheet: Story = {
  parameters: { viewport: { value: "smallPhone" } },
  render: () => <ModalExample sheet />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open review dialog" }));
    const dialog = await canvas.findByRole("dialog", { name: "Example review dialog" });
    // Rendered geometry is checked by the narrow-viewport capture; this runner remains desktop-sized.
    await expect(dialog).toHaveAttribute("data-overlay-presentation", "sheet");
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
  },
};
