import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { CourseProfilePage } from "../index";
import { CourseDraftExample, CourseExample } from "./fixtures/course-profile-page-example";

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
export const ArchivedVersion: Story = {
  render: () => <CourseExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: "Versions" }));
    await userEvent.click(canvas.getByRole("button", { name: "Digital skills v1" }));
    await expect(canvas.getByText("You're viewing Version 1, which is archived. Classes use Version 2.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "View current version" }));
    await expect(canvas.queryByText(/You're viewing Version 1/)).not.toBeInTheDocument();
  },
};
export const Intelligence: Story = {
  render: () => <CourseExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: "Intelligence" }));
    await expect(canvas.getByText("Learners reached")).toBeVisible();
  },
};
export const Draft: Story = {
  render: () => <CourseDraftExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Before you publish" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Reading your credit report/ }));
    await expect(canvas.getByRole("dialog", { name: "Reading your credit report" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
  },
};
