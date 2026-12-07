import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConnectedWorkflowsPage } from "../index";

const meta = {
  title: "07 Product pages/Administration/Connected workflows",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  return (
    <ConnectedWorkflowsPage
      site="Example site"
      published
      enrollmentOpen={false}
      careStatus="requested"
      completionConfirmed={false}
      onLaunch={() => {}}
      onSupport={() => {}}
      onCompletion={() => {}}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };
