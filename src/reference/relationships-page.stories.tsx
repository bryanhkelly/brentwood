import type { Meta, StoryObj } from "@storybook/react-vite";
import { RelationshipsExample } from "./fixtures/relationship-example";

const meta = {
  title: "07 Product pages/Administration/Relationships",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = { render: () => <RelationshipsExample /> };
