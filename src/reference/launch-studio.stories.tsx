import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { LaunchExample } from "./fixtures/launch-example";
import { WebsiteBrandExample } from "./fixtures/website-brand-example";
import { initialWebsite } from "./fixtures/site-launch-state";

const meta = {
  title: "07 Product pages/Administration/Launch Studio",
  id: "07-reference-experiences-launch-studio",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {
  render: () => <LaunchExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const navigation = within(canvas.getByRole("navigation", { name: "Launch stages" }));
    await userEvent.click(navigation.getByRole("button", { name: "Open" }));
    await expect(canvas.getByRole("button", { name: "Publish site" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Enable enrollment" })).toBeDisabled();
    await userEvent.click(navigation.getByRole("button", { name: "Establish" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save site profile" }));
    await userEvent.click(navigation.getByRole("button", { name: "Introduce" }));
    await userEvent.click(canvas.getByRole("button", { name: "Record outreach preparation" }));
    await userEvent.click(navigation.getByRole("button", { name: "Prepare" }));
    await userEvent.click(canvas.getByRole("button", { name: "Request content preparation" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Queued");
    await userEvent.click(canvas.getByRole("button", { name: "Observe example processing" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Processing");
    await userEvent.click(canvas.getByRole("button", { name: "Observe example result" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Completed with follow-up");
    await expect(canvas.getByRole("button", { name: "Record example review" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Refresh operation status" }));
    await userEvent.click(canvas.getByRole("button", { name: "Record example review" }));
    await userEvent.click(navigation.getByRole("button", { name: "Open" }));
    await userEvent.click(canvas.getByRole("button", { name: "Publish site" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Publish site" })).getByRole("button", { name: "Confirm publication" }),
    );
    await expect(canvas.getByText("Enrollment not enabled")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Enable enrollment" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Enable enrollment" })).getByRole("button", {
        name: "Confirm enrollment activation",
      }),
    );
    await expect(canvas.getByText("Enrollment enabled")).toBeVisible();
  },
};
export const Overview: Story = { render: () => <LaunchExample /> };
export const Prepare: Story = { render: () => <LaunchExample initialStage="Prepare" /> };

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
    await userEvent.click(canvas.getByRole("button", { name: "Save website revision" }));
    await expect(canvas.getByRole("button", { name: "Publish approved revision" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Approve revision" }));
    await userEvent.click(within(canvas.getByRole("dialog")).getByRole("button", { name: "Confirm" }));
    await userEvent.click(canvas.getByRole("button", { name: "Publish approved revision" }));
    await userEvent.click(within(canvas.getByRole("dialog")).getByRole("button", { name: "Confirm" }));
    await expect(canvas.getByText("Published", { exact: true })).toBeVisible();
  },
};
