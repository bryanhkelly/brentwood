import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { StudyGroupGuardianPage } from "../index";

const meta = {
  title: "07 Product pages/Guardian/Study group permissions",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <StudyGroupGuardianPage
      learner="Alex Morgan"
      group="Digital skills study circle"
      allowed={flag}
      onDecision={setFlag}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };
