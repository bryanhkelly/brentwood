import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Field, Input, Grid, Stack, Surface, Typography, ProductIcon, type ProductIconSize } from "../../index";
import { productIconNames } from "./product-icon";
const meta = { title: "01 Foundations/Product iconography", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const sizes: ProductIconSize[] = ["compact", "standard", "emphasis", "prominent", "display"];
function IconGallery() {
  const [query, setQuery] = useState("");
  const names = productIconNames.filter((name) => name.includes(query.trim().toLowerCase()));
  return (
    <Stack gap="section">
      <Typography as="h1" variant="page">
        Product iconography
      </Typography>
      <Typography as="p" variant="reading">
        Use the same icon for the same concept. Icons support labels rather than replacing them.
      </Typography>
      <section aria-label="Icon sizes" className="flex flex-wrap items-end gap-6">
        {sizes.map((size) => (
          <div key={size} className="flex flex-col items-center gap-2">
            <ProductIcon name="search" size={size} />
            <Typography variant="caption">{size}</Typography>
          </div>
        ))}
      </section>
      <Field label="Find a product icon">
        <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      </Field>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {names.length} matching {names.length === 1 ? "icon" : "icons"}
      </p>
      <Grid columns={4} gap="compact">
        {names.map((name) => (
          <Surface key={name} tone="panel" padding="standard">
            <div className="flex items-center gap-3">
              <ProductIcon name={name} size="prominent" />
              <span className="text-sm">{name}</span>
            </div>
          </Surface>
        ))}
      </Grid>
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <IconGallery /> };
export const Vocabulary: Story = {
  render: () => <IconGallery />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      view = canvasElement.ownerDocument.defaultView!;
    const examples = canvas.getByRole("region", { name: "Icon sizes" }).querySelectorAll("svg");
    await expect(Array.from(examples).map((icon) => parseFloat(view.getComputedStyle(icon).width))).toEqual([
      14, 16, 20, 24, 32,
    ]);
    await expect(examples[0]!).toHaveAttribute("stroke-width", "2");
    await expect(examples[4]!).toHaveAttribute("stroke-width", "1.5");
    const search = canvas.getByRole("searchbox", { name: "Find a product icon" });
    await userEvent.type(search, "safeguarding");
    await expect(canvas.getByText("1 matching icon")).toBeVisible();
    await expect(canvas.getByText("safeguarding", { exact: true })).toBeVisible();
    await expect(canvas.queryByText("assessment", { exact: true })).not.toBeInTheDocument();
    await userEvent.clear(search);
  },
};
