import type { Meta, StoryObj } from "@storybook/react-vite";
import { DiscoveryPage } from "../index";

const meta = { title: "07 Product pages/Shared/Discover", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = {
  render: () => (
    <DiscoveryPage
      offering="Example workshop"
      description="Four sessions"
      registrationOpen
      onOpen={() => {}}
      onRegister={() => {}}
    />
  ),
};
