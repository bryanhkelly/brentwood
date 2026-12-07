import type { Meta, StoryObj } from "@storybook/react-vite";
import { PersonalActivityPage } from "../index";

const meta = { title: "07 Product pages/Shared/My activity", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = {
  render: () => (
    <PersonalActivityPage
      offering="Example class"
      items={[{ id: "intro", title: "Introduction", complete: true }]}
      completionConfirmed={false}
      onReturn={() => {}}
    />
  ),
};
