import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { FacilitatorSessionExample } from "./fixtures/facilitated-learning-example";
import { FacilitatorSessionPage } from "../index";

const meta = {
  title: "07 Product pages/Instruction/Facilitator session",
  component: FacilitatorSessionPage,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof FacilitatorSessionPage>;
export default meta;
type Story = StoryObj;

export const VisualReview: Story = { render: () => <FacilitatorSessionExample /> };
export const Interaction: Story = {
  render: () => <FacilitatorSessionExample />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByRole("textbox", { name: "Facilitator pairing code" }), "DEMO-ABCDE");
    await userEvent.click(c.getByRole("button", { name: "Pair device" }));
    await userEvent.click(c.getByRole("button", { name: "Recheck connection" }));
    await expect(c.getByText("Connected", { exact: true })).toBeVisible();
    await userEvent.type(c.getByRole("textbox", { name: "Activity title" }), "Check for understanding");
    await userEvent.type(c.getByRole("textbox", { name: "Question" }), "Is the instruction clear?");
    await userEvent.click(c.getByRole("button", { name: "Release question" }));
    await expect(c.getByText("Prompt release accepted.")).toBeVisible();
  },
};
