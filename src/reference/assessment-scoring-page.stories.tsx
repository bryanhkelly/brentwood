import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { AssessmentScoringPage } from "../index";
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
