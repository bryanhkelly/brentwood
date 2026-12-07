import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { AttendancePage } from "../index";
import { AttendanceExample } from "./fixtures/attendance-example";

const meta = {
  title: "07 Product pages/Instruction/Attendance",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const VisualReview: Story = { render: () => <AttendanceExample /> };
export const Interactive: Story = {
  render: () => <AttendanceExample />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Attendance state" }), "Late");
    await expect(c.queryByText("Alex Morgan")).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Actions for Jordan Lee on Dec 4, 2026" }));
    await userEvent.click(c.getByRole("menuitem", { name: "Correct attendance" }));
    await expect(c.getByRole("dialog", { name: "Correct daily attendance" })).toBeVisible();
  },
};
export const Restricted: Story = {
  render: () => (
    <AttendancePage
      context="Select a workspace"
      state={{ kind: "restricted", message: "Daily records are not available." }}
    />
  ),
};
