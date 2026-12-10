import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { WebsiteBrandExample } from "./fixtures/website-brand-example";
import { initialWebsite } from "./fixtures/site-launch-state";

const meta = {
  title: "07 Product pages/Administration/Website and brand",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function WebsiteExample() {
  const [state, setState] = useState(initialWebsite);
  return (
    <WebsiteBrandExample
      state={state}
      update={setState}
      siteName="Community Learning Center"
      faculty="Jordan Williams"
    />
  );
}

export const WebsiteAndBrand: Story = {
  render: () => <WebsiteExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const choices = within(canvas.getByRole("region", { name: "Website wireframe choices" }));
    const preview = within(canvas.getByRole("region", { name: "Selected full-size grayscale wireframe" }));
    await expect(choices.getAllByRole("radio")).toHaveLength(7);
    await userEvent.click(choices.getByRole("radio", { name: "Modern Learning" }));
    await expect(preview.getByRole("img", { name: "modern home desktop structural wireframe" })).toBeVisible();
    await userEvent.selectOptions(preview.getByRole("combobox", { name: "Preview page structure" }), "about");
    const mobile = preview.getByRole("radio", { name: /^Mobile$/ });
    await userEvent.click(mobile);
    await expect(mobile).toBeChecked();
    await expect(preview.getByRole("img", { name: "modern about mobile structural wireframe" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /^Review & Finish/ }));
    await userEvent.click(await canvas.findByRole("button", { name: "Save website revision" }));
    await expect(canvas.getByRole("button", { name: "Publish approved revision" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Approve revision" }));
    await userEvent.click(within(canvas.getByRole("dialog")).getByRole("button", { name: "Confirm" }));
    await userEvent.click(canvas.getByRole("button", { name: "Publish approved revision" }));
    await userEvent.click(within(canvas.getByRole("dialog")).getByRole("button", { name: "Confirm" }));
    await expect(canvas.getByText("Published", { exact: true, selector: "dd" })).toBeVisible();
  },
};

export const WireframeStudio: Story = {
  render: () => <WebsiteExample />,
};
