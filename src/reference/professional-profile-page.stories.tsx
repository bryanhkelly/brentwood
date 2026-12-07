import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ProfessionalExample } from "./fixtures/professional-profile-page-example";

const meta = {
  title: "07 Product pages/Shared/Professional profile",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {
  render: () => <ProfessionalExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Edit profile" }));
    const name = canvas.getByRole("textbox", { name: /Professional name/ });
    await userEvent.clear(name);
    await userEvent.type(name, "Jordan M. Williams");
    await userEvent.click(canvas.getByRole("button", { name: "Save profile version" }));
    await expect(canvas.getByText("Profile version saved.")).toBeVisible();
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Jordan M. Williams");
    await expect(canvas.queryByRole("tab", { name: "Publication" })).not.toBeInTheDocument();
  },
};
export const VisualReview: Story = { render: () => <ProfessionalExample /> };
