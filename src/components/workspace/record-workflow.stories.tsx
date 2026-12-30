import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  RecordVersionHistory,
  RecordChangeComparison,
  WorkflowDecisionFields,
  EvidenceRecordCollection,
  ActionDialog,
  Stack,
  Typography,
} from "../../index";
import { deferredContentLoaded } from "../../testing/deferred-content";
const meta = { title: "03 Components/Record workflows", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function History() {
  const [view, setView] = useState("");
  return (
    <Stack className="max-w-2xl">
      <RecordVersionHistory
        items={[
          {
            id: "2",
            label: "Version 2",
            state: "current",
            dateLabel: "Dec 4",
            supersedesLabel: "Version 1",
            reason: "Corrected recorded value.",
            viewAllowed: true,
          },
          { id: "1", label: "Version 1", state: "superseded", dateLabel: "Dec 3", viewAllowed: false },
        ]}
        onView={setView}
      />
      {view && <p>View requested: {view}</p>}
      <RecordChangeComparison
        fields={[
          { id: "a", label: "Recorded score", before: "0", after: "8", change: "changed" },
          { id: "b", label: "Class", before: "Digital skills", after: "Digital skills", change: "unchanged" },
        ]}
      />
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <History /> };
export const HistoricalRecord: Story = {
  render: () => <History />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Supersedes: Version 1/)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "View Version 1" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "View Version 2" }));
    await expect(canvas.getByText("View requested: 2")).toBeVisible();
    await expect(canvas.getByText("0", { exact: true })).toBeVisible();
    await expect(canvas.getByText("8", { exact: true })).toBeVisible();
  },
};
function Decision() {
  const [selected, setSelected] = useState(""),
    [reason, setReason] = useState(""),
    [open, setOpen] = useState(false),
    [outcome, setOutcome] = useState("");
  return (
    <Stack>
      <WorkflowDecisionFields
        decisions={[
          { id: "approve", label: "Approve", allowed: true },
          { id: "correct", label: "Request correction", allowed: true, requiresReason: true },
          {
            id: "withdraw",
            label: "Withdraw",
            allowed: false,
            disabledReason: "Additional authority required",
            destructive: true,
          },
        ]}
        selectedId={selected}
        onSelect={setSelected}
        reason={reason}
        onReasonChange={setReason}
        onReview={() => setOpen(true)}
      />
      <ActionDialog
        open={open}
        title="Confirm review decision"
        description={reason || "Review the selected decision."}
        confirmLabel="Confirm decision"
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setOutcome(selected);
          setOpen(false);
        }}
      />
      {outcome && (
        <Typography as="p" role="status">
          Example decision recorded: {outcome}
        </Typography>
      )}
    </Stack>
  );
}
export const DecisionReview: Story = {
  render: () => <Decision />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const review = canvas.getByRole("button", { name: "Review decision" });
    await expect(review).toBeDisabled();
    const withdraw = canvas.getByRole("radio", { name: "Withdraw" });
    await expect(withdraw).toBeDisabled();
    await expect(withdraw).toHaveAccessibleDescription("Additional authority required");
    const correction = canvas.getByRole("radio", { name: "Request correction" });
    await userEvent.click(correction);
    await expect(correction).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Approve" })).not.toBeChecked();
    // The command stays available; a missing required reason is explained on the field instead.
    await userEvent.click(review);
    await expect(canvas.queryByRole("dialog", { name: "Confirm review decision" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("textbox", { name: /Decision reason/ })).toHaveFocus();
    await expect(canvas.getByRole("textbox", { name: /Decision reason/ })).toHaveAttribute("aria-invalid", "true");
    await userEvent.type(canvas.getByRole("textbox", { name: /Decision reason/ }), "Verify the source record.");
    await userEvent.click(review);
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Confirm review decision" })).getByRole("button", { name: "Cancel" }),
    );
    await expect(canvas.getByRole("textbox", { name: /Decision reason/ })).toHaveValue("Verify the source record.");
    await userEvent.click(review);
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Confirm review decision" })).getByRole("button", {
        name: "Confirm decision",
      }),
    );
    await expect(canvas.getByRole("status")).toHaveTextContent("Example decision recorded: correct");
  },
};
function Evidence() {
  const [requested, setRequested] = useState("");
  return (
    <Stack>
      <EvidenceRecordCollection
        items={[
          {
            id: "1",
            title: "Source document",
            state: "provided",
            reviewAllowed: true,
            attachments: [{ id: "f", name: "record.pdf", state: { kind: "complete" }, actions: { download: true } }],
          },
          { id: "2", title: "Missing record", state: "unavailable" },
        ]}
        onReview={setRequested}
        attachmentActions={{ onDownload: (id) => setRequested(id) }}
      />
      {requested && <p>Requested: {requested}</p>}
    </Stack>
  );
}
export const EvidenceActions: Story = {
  render: () => <Evidence />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Review Missing record" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Download record.pdf" }));
    await expect(canvas.getByText("Requested: f")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Review Source document" }));
    await expect(canvas.getByText("Requested: 1")).toBeVisible();
  },
};
