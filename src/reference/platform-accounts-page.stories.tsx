import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlatformAdministration } from "./fixtures/operational-examples";

const meta = {
  title: "07 Product pages/Administration/Platform accounts",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = { render: () => <PlatformAdministration /> };
