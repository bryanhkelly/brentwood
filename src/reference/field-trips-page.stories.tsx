import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FieldTripsPage } from "../index";

const meta = {
  title: "07 Product pages/Administration/Field trips",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <FieldTripsPage
      site="Example site"
      destination="Community science museum"
      approved={flag}
      consent="Not collected"
      onApprove={() => setFlag(true)}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };
