import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button, Checkbox, Field, Modal, Popover, Stack } from "../../index";

const meta = { title: "03 Components/Popover", component: Popover, parameters: { layout: "padded" } } satisfies Meta<
  typeof Popover
>;
export default meta;
type Story = StoryObj<typeof meta>;

function Filters() {
  const [archived, setArchived] = useState(false);
  return (
    <Stack>
      <p role="status">Show archived: {archived ? "Yes" : "No"}</p>
      <Popover
        label="Roster filters"
        trigger={(props) => (
          <Button {...props} variant="outline">
            Filters
          </Button>
        )}
      >
        {(close) => (
          <Stack>
            <Field label="Include archived learners">
              <Checkbox checked={archived} onChange={(event) => setArchived(event.target.checked)} />
            </Field>
            <Button size="sm" onClick={close}>
              Apply
            </Button>
          </Stack>
        )}
      </Popover>
      <Button variant="ghost">After the popover</Button>
    </Stack>
  );
}

export const Interactive: Story = {
  args: { label: "", trigger: () => null, children: null },
  render: () => <Filters />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Filters" });
    await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    await userEvent.click(trigger);
    const panel = await canvas.findByRole("dialog", { name: "Roster filters" });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    // Focus moves into the panel.
    await expect(within(panel).getByRole("button", { name: "Close" })).toHaveFocus();
    await userEvent.click(within(panel).getByRole("checkbox", { name: "Include archived learners" }));
    await expect(canvas.getByText("Show archived: Yes")).toBeVisible();
    // Escape closes and returns focus to the trigger.
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("dialog", { name: "Roster filters" })).not.toBeInTheDocument();
    await expect(trigger).toHaveFocus();
    // An outside press closes it.
    await userEvent.click(trigger);
    await canvas.findByRole("dialog", { name: "Roster filters" });
    await userEvent.click(canvas.getByRole("button", { name: "After the popover" }));
    await expect(canvas.queryByRole("dialog", { name: "Roster filters" })).not.toBeInTheDocument();
    // The render-prop close() closes from inside.
    await userEvent.click(trigger);
    await userEvent.click(
      within(await canvas.findByRole("dialog", { name: "Roster filters" })).getByRole("button", { name: "Apply" }),
    );
    await expect(canvas.queryByRole("dialog", { name: "Roster filters" })).not.toBeInTheDocument();
    await expect(trigger).toHaveFocus();
  },
};

function InDialog() {
  const [open, setOpen] = useState(true);
  return (
    <Modal open={open} onClose={() => setOpen(false)} label="Edit cohort">
      <Stack className="p-6">
        <Popover
          label="Cohort tips"
          trigger={(props) => (
            <Button {...props} variant="outline">
              Tips
            </Button>
          )}
        >
          Cohorts group learners who start together.
        </Popover>
      </Stack>
    </Modal>
  );
}
export const EscapeInsideDialog: Story = {
  args: { label: "", trigger: () => null, children: null },
  render: () => <InDialog />,
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole("dialog", { name: "Edit cohort" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Tips" }));
    await body.findByRole("dialog", { name: "Cohort tips" });
    await userEvent.keyboard("{Escape}");
    await expect(body.queryByRole("dialog", { name: "Cohort tips" })).not.toBeInTheDocument();
    // The surrounding modal stays open.
    await expect(dialog).toBeVisible();
  },
};

function ControlledFilters() {
  const [requested, setRequested] = useState(false);
  return (
    <Stack>
      <Popover
        label="Controlled filters"
        open={false}
        onOpenChange={setRequested}
        trigger={(props) => <Button {...props}>Controlled trigger</Button>}
      >
        Filter settings
      </Popover>
      <p role="status">Requested: {requested ? "open" : "closed"}</p>
    </Stack>
  );
}

export const ControlledRejection: Story = {
  args: { label: "", trigger: () => null, children: null },
  render: () => <ControlledFilters />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Controlled trigger" });
    await userEvent.click(trigger);
    await waitFor(async () => {
      await expect(canvas.getByText("Requested: open")).toBeVisible();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(canvas.queryByRole("dialog", { name: "Controlled filters" })).not.toBeInTheDocument();
    });
  },
};
