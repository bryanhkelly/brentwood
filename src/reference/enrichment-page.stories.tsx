import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { EnrichmentProgramsPage, type EnrichmentCatalogRow } from "../index";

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

const catalogItems: EnrichmentCatalogRow[] = [
  {
    id: "digital-summer",
    programTitle: "Digital skills",
    blueprint: "Youth enrichment",
    deployment: "Summer 2027",
    classTitle: "AI and digital skills",
    registrationOpen: "Open",
    registrationHref: "#register-digital",
  },
  {
    id: "studio-summer",
    programTitle: "Creative studio",
    blueprint: "Youth enrichment",
    deployment: "Summer 2027",
    classTitle: "Community mural studio",
    registrationOpen: "Closed",
  },
];

export const Interactive: Story = {
  render: () => (
    <EnrichmentProgramsPage
      catalog={{
        classes: { kind: "ready" },
        items: catalogItems,
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Enrichment programs" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Register for AI and digital skills" })).toHaveAttribute(
      "href",
      "#register-digital",
    );
    await expect(canvas.queryByRole("link", { name: "Register for Community mural studio" })).toBeNull();
  },
};

export const Empty: Story = {
  render: () => (
    <EnrichmentProgramsPage
      catalog={{
        classes: { kind: "ready", isEmpty: true },
        items: [],
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No enrichment classes yet")).toBeVisible();
  },
};
