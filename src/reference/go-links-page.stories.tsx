import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ManagedGoLinksPage } from "../index";

const meta = {
  title: "07 Product pages/Administration/Managed Go Links",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <ManagedGoLinksPage
      site="Example site"
      alias="community-center"
      published
      active={flag}
      onToggle={() => setFlag(!flag)}
      onOpen={() => {}}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };
