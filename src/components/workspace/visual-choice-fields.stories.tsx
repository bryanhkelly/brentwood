import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { PaletteChoiceField, TypefaceChoiceField, Stack } from "../../index";
const meta = { title: "03 Components/Visual choice fields", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Example({ disabled = false }: { disabled?: boolean }) {
  const [palette, setPalette] = useState("legacy"),
    [font, setFont] = useState("legacy");
  return (
    <Stack className="max-w-2xl">
      <h2 className="text-lg font-semibold">Visual identity choices</h2>
      <PaletteChoiceField
        options={[
          {
            id: "blue",
            label: "Blue and neutral",
            swatches: [
              { label: "Ink", color: "#123456" },
              { label: "Surface", color: "#FFFFFF" },
            ],
          },
          {
            id: "green",
            label: "Green and neutral",
            swatches: [
              { label: "Ink", color: "#234F38" },
              { label: "Surface", color: "#F2F2F2" },
            ],
          },
          { id: "restricted", label: "Unavailable palette", swatches: [], disabled: true },
        ]}
        value={palette}
        onChange={setPalette}
        retainedLabel="Earlier palette"
        disabled={disabled}
      />
      <TypefaceChoiceField
        label="Heading typeface"
        options={[
          { id: "serif", label: "Editorial serif" },
          { id: "sans", label: "Modern sans" },
        ]}
        value={font}
        onChange={setFont}
        retainedLabel="Earlier typeface"
        disabled={disabled}
        preview={<p className={font === "serif" ? "font-serif text-xl" : "font-sans text-xl"}>Learn with purpose.</p>}
      />
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Example /> };
export const RetainAndChoose: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText(/Current choice: Earlier palette/)).toBeVisible();
    await expect(c.getByRole("combobox", { name: "Heading typeface" })).toHaveValue("legacy");
    await expect(c.getByRole("radio", { name: "Unavailable palette" })).toBeDisabled();
    await userEvent.click(c.getByRole("radio", { name: "Blue and neutral" }));
    await expect(c.getByRole("radio", { name: "Blue and neutral" })).toBeChecked();
    await expect(c.queryByText(/Current choice: Earlier palette/)).not.toBeInTheDocument();
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Heading typeface" }), "serif");
    await expect(c.getByText("Learn with purpose.")).toHaveClass("font-serif");
  },
};
export const Disabled: Story = {
  render: () => <Example disabled />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("radio", { name: "Green and neutral" })).toBeDisabled();
    await expect(c.getByRole("combobox", { name: "Heading typeface" })).toBeDisabled();
  },
};
