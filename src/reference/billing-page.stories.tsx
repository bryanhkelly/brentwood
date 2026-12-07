import type { Meta, StoryObj } from "@storybook/react-vite";
import { Billing } from "./fixtures/billing-example";

const meta = {
  title: "07 Product pages/Commerce/Billing and invoices",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = { render: () => <Billing /> };
