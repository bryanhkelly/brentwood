import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { StudyGroupProfilePage } from "../index";
import { StudyGroupExample } from "./fixtures/study-group-profile-page-example";

const meta = {
  title: "07 Product pages/Shared/Study groups",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Member: Story = {
  render: () => <StudyGroupExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const sessions = within(canvas.getByRole("region", { name: "Study sessions" }));
    await expect(sessions.getByRole("heading", { name: "Weekly practice" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "View sessions" }));
    await userEvent.click(canvas.getByRole("button", { name: "Weekly practice" }));
    await expect(canvas.getByText("Weekly practice · Dec 9 · 4:00 PM Pacific")).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Discussion" }));
    await expect(canvas.getByRole("button", { name: "Weekly practice questions" })).toBeVisible();
  },
};
export const Visitor: Story = {
  render: () => <StudyGroupExample variant="visitor" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("tab", { name: "Discussion" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("tab", { name: "Members" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("region", { name: "Study sessions" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Request to join" }));
    await expect(canvas.getByRole("button", { name: "Request pending" })).toBeDisabled();
  },
};
export const Facilitator: Story = { render: () => <StudyGroupExample variant="facilitator" /> };
export const VisualReview: Story = { render: () => <StudyGroupExample /> };
export const Restricted: Story = {
  render: () => (
    <StudyGroupProfilePage
      state={{ kind: "restricted", message: "This group is not available." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};

export const DiscussionVisualReview: Story = { render: () => <StudyGroupExample initialTab="discussion" /> };
