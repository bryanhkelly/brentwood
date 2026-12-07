import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import type { LaunchReadinessItem } from "../index";
import { LaunchExample } from "./fixtures/launch-example";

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
export const Establish: Story = {
  render: () => <LaunchExample initialStage="Establish" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByLabelText(/Site type/), "community_nonprofit");
    await userEvent.type(canvas.getByLabelText(/Hosting organization/), "Community Network");
    await userEvent.selectOptions(canvas.getByLabelText(/Delivery preference/), "physical");
    await userEvent.click(canvas.getByRole("button", { name: "Save site information" }));
    await expect(canvas.getByText("Site information saved", { exact: true })).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Adult Learning", exact: true }));
    await userEvent.click(canvas.getByRole("button", { name: "Save program intent" }));
    await expect(canvas.getByText("Program intent saved", { exact: true })).toBeVisible();
  },
};
export const Prepare: Story = { render: () => <LaunchExample initialStage="Prepare" /> };

function OperationalPreparationExample() {
  const [checked, setChecked] = useState(false);
  const readiness: LaunchReadinessItem[] = [
    {
      id: "facilities",
      title: "Facilities & Resources",
      evidence: "Room A · 24 seats",
      status: checked ? "reviewed" : "pending",
      onReview: () => setChecked(true),
    },
    {
      id: "safety",
      title: "Safety & Readiness",
      evidence: "Safeguarding review required in the owning workspace.",
      status: "blocked",
    },
  ];
  return <LaunchExample initialStage="Prepare" readiness={readiness} />;
}

export const OperationalPreparation: Story = {
  render: () => <OperationalPreparationExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Review Facilities & Resources" }));
    await expect(canvas.getByRole("button", { name: "Review Facilities & Resources" })).toBeDisabled();
    await expect(canvas.getByText("Blocked", { exact: true })).toBeVisible();
    const navigation = within(canvas.getByRole("navigation", { name: "Launch stages" }));
    await userEvent.click(navigation.getByRole("button", { name: "Open" }));
    await expect(canvas.getByRole("heading", { name: "Opening checklist" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Enable enrollment" })).toBeDisabled();
  },
};
