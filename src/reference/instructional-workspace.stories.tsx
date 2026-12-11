import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { tokenColor } from "../testing/token-color";
import { LearningWorkspace } from "./fixtures/instructional-workspace-example";

const meta = {
  title: "06 Page archetypes/Instructional workspace",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  render: () => <LearningWorkspace />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Digital information skills");
    const orientation = canvasElement.querySelector('[data-tone="editorial"]');
    await expect(orientation).not.toBeNull();
    await expect(orientation).toHaveStyle({
      backgroundColor: tokenColor(canvasElement, "--editorial-surface"),
      borderColor: tokenColor(canvasElement, "--editorial-border"),
    });
    const tablist = within(canvas.getByRole("tablist", { name: "Lesson content" }));
    const lesson = tablist.getByRole("tab", { name: "Lesson" });
    canvas.getByRole("button", { name: "View resources" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("tabpanel", { name: "Resources" })).toHaveFocus();
    await userEvent.click(lesson);
    canvas.getByRole("button", { name: "Start activity" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("tabpanel", { name: "Activity" })).toHaveFocus();
    await userEvent.click(lesson);
    lesson.focus();
    await userEvent.keyboard(getComputedStyle(lesson).direction === "rtl" ? "{ArrowLeft}" : "{ArrowRight}");
    const activity = tablist.getByRole("tab", { name: "Activity" });
    await expect(activity).toHaveFocus();
    await expect(activity).toHaveAttribute("aria-selected", "true");
    const panel = within(canvas.getByRole("tabpanel", { name: "Activity" }));
    await userEvent.type(
      panel.getByRole("textbox", { name: /^Your reflection/ }),
      "Who published this? What evidence supports it?",
    );
    await userEvent.click(panel.getByRole("button", { name: "Save reflection" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Reflection saved.");
    await userEvent.click(canvas.getByRole("button", { name: "Mark lesson complete" }));
    await expect(canvas.getByText("1 of 2 complete")).toBeVisible();
    await expect(canvas.getByRole("progressbar", { name: "Class progress" })).toHaveAttribute("aria-valuenow", "1");
    canvas.getByRole("button", { name: "Next lesson" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("heading", { name: "Practice evaluating a claim" })).toHaveFocus();
    await expect(canvas.getByRole("tab", { name: "Lesson" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(canvas.getByRole("tab", { name: "Activity" }));
    await expect(canvas.getByRole("textbox", { name: /^Your reflection/ })).toHaveValue("");
    await userEvent.click(canvas.getByRole("button", { name: /Recognize reliable information/ }));
    await userEvent.click(canvas.getByRole("tab", { name: "Activity" }));
    await expect(canvas.getByRole("textbox", { name: /^Your reflection/ })).toHaveValue(
      "Who published this? What evidence supports it?",
    );
  },
};
export const VisualReview: Story = { render: () => <LearningWorkspace /> };

export const RecordedLearning: Story = {
  render: () => <LearningWorkspace recorded />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector("video")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Open recording" }));
    await expect(canvasElement.querySelector("video")).toBeInTheDocument();
    await expect(canvas.getByText("0 of 2 complete")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Practice evaluating a claim/ }));
    await expect(canvasElement.querySelector("video")).toBeNull();
    await expect(canvas.getByRole("button", { name: "Open recording" })).toBeVisible();
  },
};
export const RecordedVisualReview: Story = { render: () => <LearningWorkspace recorded /> };
