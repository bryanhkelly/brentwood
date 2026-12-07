import type { Meta, StoryObj } from "@storybook/react-vite";
import { NotFoundPage } from "../index";

const meta = { title: "07 Product pages/Shared/Not found", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = {
  render: () => <NotFoundPage message="This destination is not available." onReturn={() => {}} />,
};
