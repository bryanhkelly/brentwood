import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { CollaborationExample } from "./fixtures/collaboration-example";

const meta = {
  title: "07 Product pages/Shared/Collaboration and scheduling",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Events: Story = { render: () => <CollaborationExample kind="events" /> };
export const StudyGroups: Story = { render: () => <CollaborationExample kind="groups" /> };
export const Conferences: Story = { render: () => <CollaborationExample kind="conferences" /> };
export const DirectoryInteractive: Story = {
  render: () => <CollaborationExample kind="groups" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Search study groups" }), "algebra");
    await expect(canvas.queryByText("Digital skills study circle")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Algebra study lab" }));
    await expect(canvas.getByRole("dialog", { name: "Algebra study lab" })).toBeVisible();
  },
};
