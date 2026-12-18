import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { InternalMessagesPage, Panel, Typography } from "../index";

const meta = {
  title: "07 Product pages/Communications/Messages and discussions",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Stands in for the application's internal messages panel, which owns conversations and commands. */
const messages = (
  <Panel title="Conversations">
    <Typography as="p">Field trip planning · Jordan Lee · 2 new messages</Typography>
  </Panel>
);

export const AllConversations: Story = {
  render: () => <InternalMessagesPage messages={messages} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Your authorized internal conversations.")).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "All conversations" })).not.toBeInTheDocument();
  },
};

export const ClassConversations: Story = {
  render: () => <InternalMessagesPage allConversationsHref="#messages" messages={messages} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Authorized correspondence and collaboration for this Class.")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "All conversations" })).toHaveAttribute("href", "#messages");
  },
};
