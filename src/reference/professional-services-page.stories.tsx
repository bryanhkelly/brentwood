import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfessionalServices } from "./fixtures/operational-examples";

const meta = {
  title: "07 Product pages/Commerce/Professional services",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = { render: () => <ProfessionalServices /> };
