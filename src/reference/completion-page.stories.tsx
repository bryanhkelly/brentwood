import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { CompletionPage } from "../index";
import {
  applyCompletionCorrection,
  approveCompletionCorrection,
  confirmCompletion,
  initialCompletion,
  issueCompletion,
  requestCompletionCorrection,
} from "./fixtures/completion-state";

const meta = {
  title: "07 Product pages/Administration/Completion and credentials",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [state, setState] = useState(initialCompletion);
  const required = ["intro"];
  const confirmed = confirmCompletion(state, required, required);
  const issued = issueCompletion(state, required, required);
  return (
    <CompletionPage
      learner="Alex Morgan"
      offering="Example workshop"
      registration="Example registration"
      evidence={[{ id: "intro", title: "Introduction", complete: true }]}
      decisions={state.decisions}
      awards={state.awards}
      correction={state.correction}
      canConfirm={confirmed !== state}
      canIssue={issued !== state}
      onConfirm={() => setState(confirmed)}
      onIssue={() => setState(issued)}
      onRequestCorrection={(reason) => setState(requestCompletionCorrection(state, reason))}
      onApproveCorrection={() => setState(approveCompletionCorrection(state))}
      onApplyCorrection={() => setState(applyCompletionCorrection(state, required))}
      onOpenWallet={() => {}}
    />
  );
}

export const ReviewAndIssue: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Issue completion achievement" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Confirm noncredit completion" }));
    await userEvent.click(canvas.getByRole("button", { name: "Issue completion achievement" }));
    await expect(canvas.getByText("Currently valid", { exact: true })).toBeVisible();
  },
};
