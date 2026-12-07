import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { StudentServicesPage } from "../index";

const meta = {
  title: "07 Product pages/Administration/Student services",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <StudentServicesPage
      learner="Alex Morgan"
      status={flag ? "reviewed" : "requested"}
      onReview={() => setFlag(true)}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };
