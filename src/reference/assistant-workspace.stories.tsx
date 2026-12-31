import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { AssistantExample } from "./fixtures/assistant-workspace-example";
import { AskExample } from "./fixtures/ask-conversation-example";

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
    await expect(canvas.getByRole("region", { name: "Attachments" })).toHaveTextContent("Example review queue");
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

export const AskConversation: Story = {
  render: () => <AskExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Message Ask" }), "What is due this week?");
    await userEvent.click(canvas.getByRole("button", { name: "Send message" }));
    await expect(canvas.getByText("Understanding your question…")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Message Ask" }), "And next week?");
    await expect(canvas.queryByRole("button", { name: "Send message" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Stop answering" }));
    await expect(canvas.getByText("You stopped this answer.")).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Message Ask" })).toHaveValue("And next week?");
    await userEvent.click(canvas.getByRole("button", { name: "Ask again" }));
    await userEvent.click(canvas.getByRole("button", { name: "Show example failure" }));
    await userEvent.click(canvas.getByRole("button", { name: "Ask again" }));
    await userEvent.click(canvas.getByRole("button", { name: "Show example answer" }));
    await expect(canvas.getByRole("region", { name: "Records used" })).toHaveTextContent("Reading reflection");
    await userEvent.click(canvas.getByRole("button", { name: "Good answer" }));
    await expect(canvas.getByRole("button", { name: "Good answer" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Bad answer" }));
    await expect(canvas.getByRole("button", { name: "Good answer" })).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Something is wrong" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Tell us more (optional)" }), "One date is off");
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvas.getByText("Thank you. This helps us improve Ask.")).toBeVisible();
  },
};
export const AskPanel: Story = { render: () => <AskExample mode="panel" start="answered" /> };
export const AskAnswered: Story = { render: () => <AskExample start="answered" /> };
/** A long conversation opens at its latest question; the question being answered stays pinned while reading. */
export const AskLongConversation: Story = {
  render: () => <AskExample start="long" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Questions in this conversation" }));
    await userEvent.click(await canvas.findByRole("menuitem", { name: "When is my next session?" }));
    const second = canvas.getByText("When is my next session?", { selector: "p" });
    await expect(second).toBeVisible();
    await expect(second.closest("[data-ask-question]")).toHaveFocus();
    canvas.getAllByText("Example detail 12")[1]!.scrollIntoView();
    await userEvent.click(
      await canvas.findByRole("button", { name: "Back to your question: When is my next session?" }),
    );
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: /^Back to your question/ })).not.toBeInTheDocument(),
    );
  },
};
export const AskFailed: Story = { render: () => <AskExample start="failed" /> };
export const AskBirthDate: Story = {
  render: () => <AskExample start="birth-date" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("textbox", { name: "Message Ask" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Continue" })).toBeDisabled();
  },
};
export const AskUnavailable: Story = { render: () => <AskExample start="unavailable" /> };
export const AskLoading: Story = { render: () => <AskExample start="loading" /> };
export const AskLoadFailed: Story = { render: () => <AskExample start="load-failed" /> };
