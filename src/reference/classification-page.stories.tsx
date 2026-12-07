import type { Meta, StoryObj } from "@storybook/react-vite";
import { ClassificationExample } from "./fixtures/relationship-example";

const meta = {
  title: "07 Product pages/Administration/Classification",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = { render: () => <ClassificationExample /> };
