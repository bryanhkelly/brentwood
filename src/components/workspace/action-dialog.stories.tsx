import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "../ui/button";
import { Modal } from "../ui/modal";
import { ActionDialog } from "./action-dialog";

const meta = {
  id: "workspace-action-dialog",
  title: "05 Interaction patterns/Action dialog",
  component: ActionDialog,
} satisfies Meta<typeof ActionDialog>;
export default meta;
type Story = StoryObj<typeof meta>;
const args = {
  open: false,
  title: "Revoke preview",
  description: "Existing links will stop working.",
  confirmLabel: "Revoke link",
  onConfirm: () => {},
  onClose: () => {},
  destructive: true,
};

function NestedExample({ pending = false }: { pending?: boolean }) {
  const [sharing, setSharing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  return (
    <>
      <Button onClick={() => setSharing(true)}>Share preview</Button>
      <Modal open={sharing} onClose={() => setSharing(false)} label="Sharing">
        <div className="space-y-3 p-5">
          <Button onClick={() => setConfirming(true)}>Revoke preview</Button>
          <Button variant="outline" onClick={() => setSharing(false)}>
            Close sharing
          </Button>
          {confirmed && <p role="status">Revocation confirmed</p>}
        </div>
      </Modal>
      <ActionDialog
        {...args}
        open={confirming}
        pending={pending}
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          setConfirmed(true);
          setConfirming(false);
        }}
      />
    </>
  );
}

export const NestedConfirmation: Story = {
  args,
  render: () => <NestedExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Share preview" });
    await userEvent.click(trigger);
    const sharing = within(canvas.getByRole("dialog", { name: "Sharing" }));
    const revoke = sharing.getByRole("button", { name: "Revoke preview" });
    await userEvent.click(revoke);
    const parent = canvasElement.querySelector<HTMLDialogElement>('dialog[aria-label="Sharing"]')!;
    await expect(parent).toHaveAttribute("open");
    await expect(parent).not.toBeVisible();
    let dialog = within(canvas.getByRole("dialog", { name: "Revoke preview" }));
    // The dialog box is a container: a hairline border and no focus ring of its own.
    const box = canvas.getByRole("dialog", { name: "Revoke preview" });
    await expect(getComputedStyle(box).borderTopWidth).toBe("1px");
    await expect(getComputedStyle(box).outlineStyle).toBe("none");
    await expect(box.querySelector("fieldset")).toBeNull();
    const footer = box.querySelector("[data-action-footer='dialog']")!;
    await expect(footer).toHaveAttribute("data-gap", "standard");
    const edge = footer.getBoundingClientRect();
    const confirm = dialog.getByRole("button", { name: "Revoke link" }).getBoundingClientRect();
    const rtl = getComputedStyle(footer).direction === "rtl";
    await expect(Math.abs(rtl ? confirm.left - edge.left : confirm.right - edge.right)).toBeLessThan(2);
    await expect(dialog.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await userEvent.keyboard("[Escape]");
    await expect(canvas.queryByRole("dialog", { name: "Revoke preview" })).not.toBeInTheDocument();
    await expect(parent).toBeVisible();
    await expect(revoke).toHaveFocus();
    await userEvent.click(revoke);
    dialog = within(canvas.getByRole("dialog", { name: "Revoke preview" }));
    await userEvent.click(dialog.getByRole("button", { name: "Revoke link" }));
    await expect(parent).toBeVisible();
    await expect(sharing.getByRole("status")).toHaveTextContent("Revocation confirmed");
    await userEvent.click(sharing.getByRole("button", { name: "Close sharing" }));
    await expect(trigger).toHaveFocus();
  },
};
export const PendingCannotDismiss: Story = {
  args,
  render: () => <NestedExample pending />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Share preview" }));
    await userEvent.click(canvas.getByRole("button", { name: "Revoke preview" }));
    const element = canvas.getByRole("dialog", { name: "Revoke preview" });
    const dialog = within(element);
    await expect(element).toHaveAttribute("aria-busy", "true");
    await expect(dialog.getByRole("button", { name: "Cancel" })).toBeDisabled();
    await expect(dialog.getByRole("button", { name: "Saving..." })).toBeDisabled();
    await userEvent.keyboard("[Escape]");
    await expect(element).toBeVisible();
  },
};

function RecoverableConfirmation() {
  const [attempt, setAttempt] = useState(0);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Review record</Button>
      <ActionDialog
        open={open}
        title="Confirm record"
        description="Review the record before confirming."
        confirmLabel="Confirm"
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setAttempt((n) => n + 1);
        }}
      >
        {attempt > 0 && <p role="alert">Review the required information. Attempt {attempt}.</p>}
      </ActionDialog>
    </>
  );
}
export const RetryAfterSynchronousValidation: Story = {
  args,
  render: () => <RecoverableConfirmation />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Review record" }));
    const dialog = within(canvas.getByRole("dialog", { name: "Confirm record" }));
    await userEvent.click(dialog.getByRole("button", { name: "Confirm" }));
    await expect(dialog.getByRole("alert")).toHaveTextContent("Attempt 1.");
    await userEvent.click(dialog.getByRole("button", { name: "Confirm" }));
    await expect(dialog.getByRole("alert")).toHaveTextContent("Attempt 2.");
  },
};
