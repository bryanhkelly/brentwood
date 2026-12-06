import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { AssistantExample } from "./fixtures/assistant-workspace-example";

const meta = {
  title: "07 Product pages/Shared/Assistant",
  id: "07-reference-experiences-assistant-workspace",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {
  render: () => <AssistantExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const question = canvas.getByRole("textbox", { name: "Your question" });
    await userEvent.type(question, "What needs my attention?");
    await userEvent.click(canvas.getByRole("button", { name: "Send question" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("Your draft is retained");
    await expect(question).toHaveValue("What needs my attention?");
    await userEvent.click(canvas.getByRole("button", { name: "Retry question" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Processing");
    await userEvent.click(canvas.getByRole("button", { name: "Observe example answer" }));
    await expect(canvas.getByRole("region", { name: "Evidence references" })).toHaveTextContent("Example review queue");
    await userEvent.click(canvas.getByRole("button", { name: "Review action" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Confirm proposed action" })).getByRole("button", { name: "Cancel" }),
    );
    await expect(canvas.getByText("Decision required")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Review action" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Confirm proposed action" })).getByRole("button", {
        name: "Confirm action",
      }),
    );
    await expect(canvas.getByText("Decision confirmed")).toBeVisible();
    await expect(canvas.getByRole("status")).toHaveTextContent("Processing");
    await userEvent.click(canvas.getByRole("button", { name: "Observe example result" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Completed with follow-up");
    await userEvent.click(canvas.getByRole("button", { name: "Refresh action result" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Draft reminder: Completed");
  },
};
export const Decline: Story = {
  render: () => <AssistantExample preview />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Not now" }));
    await expect(canvas.getByText("Declined")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Review action" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("status")).not.toBeInTheDocument();
  },
};
export const VisualReview: Story = { render: () => <AssistantExample preview /> };
