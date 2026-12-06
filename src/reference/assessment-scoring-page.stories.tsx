import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ActionDialog, AssessmentScoringPage } from "../index";

const meta = {
  title: "07 Product pages/Instruction/Assessment scoring",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [selected, setSelected] = useState("r1");
  const [points, setPoints] = useState<Record<string, string>>({ r1: "", r2: "" });
  const [recorded, setRecorded] = useState<ReadonlySet<string>>(new Set());
  const [confirm, setConfirm] = useState(false);
  const [finalized, setFinalized] = useState(false);
  const rows = ["r1", "r2"].map((id, index) => ({
    id,
    label: index === 0 ? "Evaluate a claim" : "Identify the original source",
    learner: "Alex Morgan",
    revision: "Response revision 2",
    prompt: (
      <p>
        {index === 0 ? "How would you verify a claim encountered online?" : "What makes a primary source reliable?"}
      </p>
    ),
    response: (
      <p>
        {index === 0
          ? "Compare independent evidence, check the publisher and date, and find the original source."
          : "It provides direct evidence and an identifiable author."}
      </p>
    ),
    scoringKey: <p>Credit relevant evidence, provenance, and a clear explanation.</p>,
    status: {
      label: recorded.has(id) ? "Score recorded" : "Awaiting score",
      tone: recorded.has(id) ? ("success" as const) : ("attention" as const),
    },
    maxPoints: 5,
    points: points[id] ?? "",
    error: points[id] && (Number(points[id]) < 0 || Number(points[id]) > 5) ? "Enter 0–5 points." : undefined,
    scoreAllowed: !recorded.has(id),
    receipt: recorded.has(id) ? "Example score recorded for this response revision." : undefined,
  }));
  return (
    <AssessmentScoringPage
      context="Digital information skills · Source evaluation · Authorized scorer"
      state={{ kind: "ready", rows }}
      selected={selected}
      onSelect={setSelected}
      onPointsChange={(id, value) => setPoints((previous) => ({ ...previous, [id]: value }))}
      onRecordScore={(id) => setRecorded((previous) => new Set([...previous, id]))}
      attempts={[
        {
          id: "attempt1",
          label: "Alex Morgan · Attempt 1",
          status: {
            label: finalized ? "Finalized" : recorded.size === 2 ? "Ready to finalize" : "Scoring in progress",
            tone: finalized ? "success" : "neutral",
          },
          finalizeAllowed: recorded.size === 2 && !finalized,
        },
      ]}
      onFinalize={() => setConfirm(true)}
      confirmation={
        <ActionDialog
          open={confirm}
          title="Finalize attempt"
          description="Finalize this exact example attempt result. This does not release a gradebook score."
          confirmLabel="Finalize"
          onClose={() => setConfirm(false)}
          onConfirm={() => {
            setConfirm(false);
            setFinalized(true);
          }}
        />
      }
    />
  );
}
export const VisualReview: Story = { render: () => <Example /> };
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("button", { name: /Finalize attempt/ })).not.toBeInTheDocument();
    await userEvent.type(c.getByRole("spinbutton"), "0");
    await userEvent.click(c.getByRole("button", { name: "Record score" }));
    await expect(c.getByText("Example score recorded for this response revision.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: /Identify the original source/ }));
    await userEvent.type(c.getByRole("spinbutton"), "4");
    await userEvent.click(c.getByRole("button", { name: "Record score" }));
    await userEvent.click(c.getByRole("button", { name: /Finalize attempt Alex Morgan/ }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Finalize attempt" })).getByRole("button", { name: "Finalize" }),
    );
    await expect(c.getByText("Finalized", { exact: true })).toBeVisible();
  },
};
export const Restricted: Story = {
  render: () => (
    <AssessmentScoringPage
      state={{ kind: "restricted", message: "This scoring assignment is not available." }}
      context="Scoring assignment"
      selected=""
      onSelect={() => undefined}
    />
  ),
};
