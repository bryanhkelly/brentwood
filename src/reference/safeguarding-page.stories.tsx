import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SafeguardingWorkspacePage } from "../index";

const meta = {
  title: "07 Product pages/Administration/Safeguarding",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <SafeguardingWorkspacePage
      checklist="Practice safeguarding checklist"
      reviewed={flag}
      canReview
      onReview={() => setFlag(true)}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };
