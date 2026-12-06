import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, userEvent, within } from "storybook/test";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { ActionFooter } from "./action-footer";
import { ContextTray } from "./context-tray";

const meta = {
  id: "04-application-patterns-context-tray",
  title: "05 Interaction patterns/Context tray",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [name, setName] = useState("Example record");
  return (
    <div className="p-6">
      <Button onClick={() => setOpen(true)}>Edit record</Button>
      <ContextTray title="Edit record" open={open} pending={pending} onClose={() => setOpen(false)}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setPending(true);
          }}
        >
          <Field label="Name">
            <Input value={name} disabled={pending} onChange={(event) => setName(event.target.value)} />
          </Field>
          <Button className="mt-4" type="submit" loading={pending}>
            Save changes
          </Button>
          {pending && (
            <Button type="button" variant="outline" onClick={() => setPending(false)}>
              Complete example save
            </Button>
          )}
        </form>
      </ContextTray>
    </div>
  );
}
export const DraftAndPendingDismissal: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Edit record" });
    await userEvent.click(trigger);
    const tray = canvas.getByRole("dialog", { name: "Edit record" });
    const content = within(tray);
    const field = content.getByRole("textbox", { name: "Name" });
    await userEvent.clear(field);
    await userEvent.type(field, "Updated record");
    await fireEvent.pointerDown(tray, { clientX: -1, clientY: -1 });
    await fireEvent.click(tray, { clientX: -1, clientY: -1 });
    await expect(tray).toBeVisible();
    await expect(field).toHaveValue("Updated record");
    await userEvent.click(content.getByRole("button", { name: "Save changes" }));
    await expect(tray).toHaveAttribute("aria-busy", "true");
    await expect(content.getByRole("button", { name: "Close Edit record" })).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    await expect(tray).toBeVisible();
    await userEvent.click(content.getByRole("button", { name: "Complete example save" }));
    await userEvent.click(content.getByRole("button", { name: "Close Edit record" }));
    await expect(trigger).toHaveFocus();
    await expect(canvas.queryByRole("dialog", { name: "Edit record" })).not.toBeInTheDocument();
  },
};

function DrawerVariants() {
  const [side, setSide] = useState<"start" | "end" | null>(null);
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex gap-3 p-6">
      <Button variant="outline" onClick={() => setSide("start")}>
        Open filters
      </Button>
      <Button onClick={() => setSide("end")}>Open details</Button>
      <p role="status">{saved ? "Details saved" : "Not saved"}</p>
      <ContextTray
        title={side === "start" ? "Roster filters" : "Learner details"}
        description={side === "end" ? "Changes apply to this learner only." : undefined}
        side={side ?? "end"}
        size={side === "end" ? "wide" : "standard"}
        open={side !== null}
        onClose={() => setSide(null)}
        footer={
          <ActionFooter>
            <Button variant="outline" onClick={() => setSide(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setSaved(true);
                setSide(null);
              }}
            >
              Save
            </Button>
          </ActionFooter>
        }
      >
        <Field label="Preferred name">
          <Input defaultValue="Jordan" />
        </Field>
      </ContextTray>
    </div>
  );
}
export const SidesDescriptionAndFooter: Story = {
  render: () => <DrawerVariants />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open details" }));
    const details = canvas.getByRole("dialog", { name: "Learner details" });
    await expect(details).toHaveAccessibleDescription("Changes apply to this learner only.");
    const view = canvasElement.ownerDocument.defaultView!;
    // Opens from the inline end edge.
    const rtl = view.getComputedStyle(details).direction === "rtl";
    const detailRect = details.getBoundingClientRect();
    await expect(Math.round(rtl ? detailRect.left : detailRect.right)).toBe(rtl ? 0 : Math.round(view.innerWidth));
    await userEvent.click(within(details).getByRole("button", { name: "Save" }));
    await expect(canvas.getByText("Details saved")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Open filters" }));
    const filters = canvas.getByRole("dialog", { name: "Roster filters" });
    const filterRect = filters.getBoundingClientRect();
    await expect(Math.round(rtl ? filterRect.right : filterRect.left)).toBe(rtl ? Math.round(view.innerWidth) : 0);
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("dialog", { name: "Roster filters" })).not.toBeInTheDocument();
  },
};
