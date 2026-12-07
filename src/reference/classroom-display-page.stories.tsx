import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ClassroomDisplayPage } from "../index";
import { ClassroomDisplayExample } from "./fixtures/facilitated-learning-example";

const meta = {
  title: "07 Product pages/Instruction/Classroom display",
  component: ClassroomDisplayPage,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ClassroomDisplayPage>;
export default meta;
type Story = StoryObj;

export const VisualReview: Story = {
  render: () => (
    <ClassroomDisplayPage
      state={{ kind: "ready" }}
      join={{ code: "DEMO-ABCDE", expiresLabel: "10:30 AM" }}
      prompt={{ text: "Public lesson prompt", choices: ["Yes", "No"] }}
    />
  ),
};
export const Activation: Story = {
  render: () => <ClassroomDisplayExample />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByText("Public lesson prompt")).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Activate display" }));
    await expect(c.getByText("Public lesson prompt")).toBeVisible();
  },
};
export const Unavailable: Story = {
  render: () => (
    <ClassroomDisplayPage
      state={{ kind: "unavailable", detail: "Presentation unavailable." }}
      prompt={{ text: "Public lesson prompt" }}
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByText("Public lesson prompt")).not.toBeInTheDocument();
    await expect(c.getByText("Presentation unavailable.")).toBeVisible();
  },
};
