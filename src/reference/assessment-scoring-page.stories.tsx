import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { useState } from "react";
import { AssessmentScoringPage, Button, Notice } from "../index";
import { ScoringExample } from "./fixtures/assessment-scoring-page-example";

const meta = {
  title: "07 Product pages/Instruction/Assessment scoring",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const VisualReview: Story = { render: () => <ScoringExample /> };
export const Interactive: Story = {
  render: () => <ScoringExample />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole("button", { name: /Finalize attempt/ })).not.toBeInTheDocument();
    await userEvent.type(c.getByRole("spinbutton"), "0");
    await userEvent.click(c.getByRole("button", { name: "Record score" }));
    await expect(c.getByText("Example score recorded for this response revision.")).toBeVisible();
    const back = c.queryByRole("button", { name: "Back to responses" });
    if (back) await userEvent.click(back);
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

function ConfirmedFinalizationExample() {
  const [finalized, setFinalized] = useState(false);
  return (
    <AssessmentScoringPage
      title="Authorized scoring assignment"
      context="Score exact response revisions and finalize only complete accepted attempts."
      actions={<Button variant="outline">Back to workspace</Button>}
      notices={<Notice tone="info">This route requires an exact authorized assignment link.</Notice>}
      state={{
        kind: "ready",
        rows: [
          {
            id: "response-1",
            label: "Explain photosynthesis",
            revision: "Response revision 2",
            learner: "Alex Morgan",
            prompt: "Explain photosynthesis in two sentences.",
            response: "Plants turn light into chemical energy.",
            status: { label: "Scored", tone: "success" },
            maxPoints: 4,
            points: "4",
          },
        ],
      }}
      selected="response-1"
      onSelect={() => undefined}
      attempts={[{ id: "attempt-1", label: "Alex Morgan, attempt 1", finalizeAllowed: !finalized }]}
      confirmFinalize
      onFinalize={() => setFinalized(true)}
      finalizeCommand={
        finalized ? { kind: "accepted", detail: "Result finalized: 4 / 4 at revision 1." } : { kind: "idle" }
      }
    />
  );
}

/** Finalizing asks first; the accepted result is confirmed on the page. */
export const ConfirmedFinalization: Story = {
  render: () => <ConfirmedFinalizationExample />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { name: "Authorized scoring assignment" })).toBeVisible();
    await expect(c.getByText("This route requires an exact authorized assignment link.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Finalize attempt Alex Morgan, attempt 1" }));
    const dialog = await within(document.body).findByRole("dialog", {
      name: "Finalize this exact assessment attempt result?",
    });
    await expect(c.queryByText("Result finalized: 4 / 4 at revision 1.")).not.toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Finalize attempt" }));
    await expect(c.getByText("Result finalized: 4 / 4 at revision 1.")).toBeVisible();
  },
};

/** Notices stay visible while responses load. */
export const LoadingWithNotice: Story = {
  render: () => (
    <AssessmentScoringPage
      state={{ kind: "loading" }}
      context="Scoring assignment"
      selected=""
      onSelect={() => undefined}
      notices={<Notice tone="info">This route requires an exact authorized assignment link.</Notice>}
    />
  ),
};
