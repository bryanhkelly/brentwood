import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { EnrichmentProgramsPage } from "../index";

const meta = {
  title: "07 Product pages/Administration/Enrichment programs",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <EnrichmentProgramsPage
      site="Example site"
      season="Summer 2027"
      offering="Digital skills enrichment"
      reviewed={flag}
      onReview={() => setFlag(true)}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };
