import type { Meta, StoryObj } from "@storybook/react-vite";
import { Purchase } from "./fixtures/purchase-example";

const meta = {
  title: "07 Product pages/Commerce/Purchasing and licensing",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = { render: () => <Purchase organization /> };
