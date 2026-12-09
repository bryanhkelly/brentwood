import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { CourseProfilePage } from "../index";
import { CourseExample } from "./fixtures/course-profile-page-example";

const meta = {
  title: "07 Product pages/Administration/Course profile",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  render: () => <CourseExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Practical Digital Skills");
    const preview = within(canvas.getByRole("region", { name: "Curriculum at a glance" }));
    await expect(preview.getByRole("heading", { name: "Evaluating information" })).toBeVisible();
    await expect(preview.getByText("Lessons", { exact: true })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "View curriculum" }));
    await userEvent.click(canvas.getByRole("button", { name: "Evaluating information" }));
    await expect(canvas.getByRole("dialog", { name: "Evaluating information" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
  },
};
export const VisualReview: Story = { render: () => <CourseExample /> };
export const ReadOnly: Story = {
  render: () => <CourseExample manage={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Manage course" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("tab", { name: "Reviews and publication" })).not.toBeInTheDocument();
  },
};
export const Restricted: Story = {
  render: () => (
    <CourseProfilePage
      state={{ kind: "restricted", message: "This record is unavailable in your workspace." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
export const Loading: Story = {
  render: () => <CourseProfilePage state={{ kind: "loading" }} selectedTab="overview" onTabChange={() => undefined} />,
};
export const Error: Story = {
  render: () => (
    <CourseProfilePage
      state={{ kind: "error", message: "This record could not be loaded." }}
      selectedTab="overview"
      onTabChange={() => undefined}
    />
  ),
};
