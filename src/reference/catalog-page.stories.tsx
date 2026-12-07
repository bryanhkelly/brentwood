import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { CatalogPage } from "../index";

const meta = { title: "07 Product pages/Administration/Catalog", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [query, setQuery] = useState("");
  const [adopted, setAdopted] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  return (
    <CatalogPage
      rows={[
        {
          id: "digital",
          name: "AI & Digital Skills",
          subject: "Digital literacy",
          version: 2,
          contentCount: 4,
          adoption: adopted ? "Version " + adopted : "Not adopted",
        },
      ].filter((item) => item.name.toLowerCase().includes(query.toLowerCase()))}
      query={query}
      onQueryChange={setQuery}
      availableVersion={2}
      adoptedVersion={adopted}
      classVersion={pinned}
      onAdopt={() => setAdopted(2)}
      onPinClass={() => setPinned(adopted)}
      onOpenCourse={() => {}}
      onOpenLibrary={() => {}}
      onOpenProgram={() => {}}
      onOpenDeployment={() => {}}
    />
  );
}

export const Adoption: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Adopt published version" }));
    await userEvent.click(canvas.getByRole("button", { name: "Pin adopted version to class" }));
    await expect(canvas.getByRole("button", { name: "Pin adopted version to class" })).toBeDisabled();
  },
};
