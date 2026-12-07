import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SchoolYearSetupPage } from "../index";

const meta = {
  title: "07 Product pages/Administration/School-year setup",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <SchoolYearSetupPage
      site="Example site"
      year="2027–2028"
      firstDay="August 23, 2027"
      lastDay="June 2, 2028"
      confirmed={flag}
      onConfirm={() => setFlag(true)}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };
