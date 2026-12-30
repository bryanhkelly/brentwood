import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ImportPreview, IdentityReconciliationPanel, Stack, Button, type ImportPreviewRow } from "../../index";
import { deferredContentLoaded } from "../../testing/deferred-content";
const meta = { title: "03 Components/Import review", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const rows: ImportPreviewRow[] = [
  { id: "1", label: "Example contact", state: "valid" },
  { id: "2", label: "Repeated contact", state: "duplicate", detail: "Already present" },
  { id: "3", label: "Incomplete contact", state: "rejected", detail: "Missing required field" },
];
function Example() {
  const [confirmed, setConfirmed] = useState(false),
    [reviewed, setReviewed] = useState(false),
    [eligible, setEligible] = useState(true);
  return (
    <Stack>
      <ImportPreview
        rows={rows}
        summary="3 source rows validated"
        confirmed={confirmed}
        onConfirmedChange={setConfirmed}
        canReview={eligible}
        onReview={() => setReviewed(true)}
      />
      {reviewed && <p>Import review requested.</p>}
      <Button
        onClick={() => {
          setEligible(false);
          setConfirmed(false);
        }}
      >
        Change source
      </Button>
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Example /> };
export const ConfirmPreview: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await expect(c.getByText("Already present")).toBeVisible();
    await expect(c.getByRole("button", { name: "Review import action" })).toBeDisabled();
    await userEvent.click(c.getByRole("checkbox", { name: /I reviewed/ }));
    await userEvent.click(c.getByRole("button", { name: "Review import action" }));
    await expect(c.getByText("Import review requested.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Change source" }));
    await expect(c.getByRole("button", { name: "Review import action" })).toBeDisabled();
  },
};
function Mapping() {
  const [selected, setSelected] = useState(""),
    [confirmed, setConfirmed] = useState(false),
    [approved, setApproved] = useState(false);
  return (
    <IdentityReconciliationPanel
      record={{
        id: "source",
        sourceLabel: "External learner",
        sourceReference: "Source: example district",
        state: approved ? "approved" : "ambiguous",
        candidates: [
          { id: "a", label: "Jordan Lee" },
          { id: "b", label: "Alex Morgan" },
          { id: "c", label: "Unavailable match", disabled: true },
        ],
      }}
      selectedId={selected}
      onSelect={setSelected}
      confirmed={confirmed}
      onConfirmedChange={setConfirmed}
      canApprove
      onApprove={() => setApproved(true)}
    />
  );
}
export const ExplicitMapping: Story = {
  render: () => <Mapping />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement),
      select = c.getByRole("combobox", { name: "Existing identity" });
    await expect(c.getByRole("button", { name: "Approve mapping" })).toBeDisabled();
    await userEvent.selectOptions(select, "a");
    await userEvent.click(c.getByRole("checkbox", { name: /I confirm/ }));
    await userEvent.selectOptions(select, "b");
    await expect(c.getByRole("checkbox", { name: /I confirm/ })).not.toBeChecked();
    await expect(c.getByRole("button", { name: "Approve mapping" })).toBeDisabled();
    await userEvent.click(c.getByRole("checkbox", { name: /I confirm/ }));
    await userEvent.click(c.getByRole("button", { name: "Approve mapping" }));
    await expect(c.getByText("Mapping approved")).toBeVisible();
    await expect(select).toBeDisabled();
  },
};
