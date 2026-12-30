import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Pairing, Playback, Display, Prompt } from "../../reference/fixtures/facilitated-learning-example";
import { deferredContentLoaded } from "../../testing/deferred-content";
const meta = { title: "03 Components/Facilitated learning", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const VisualReview: Story = { render: () => <Pairing /> };
export const PairingAndExpiry: Story = {
  render: () => <Pairing />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await userEvent.type(c.getByRole("textbox", { name: "Facilitator pairing code" }), "DEMO-ABCDE");
    await userEvent.click(c.getByRole("button", { name: "Pair device" }));
    await expect(c.getByText("Not connected", { exact: true })).toBeVisible();
    await expect(c.getByText("Request accepted. Waiting for the device to connect.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Recheck connection" }));
    await expect(c.getByText("Connected", { exact: true })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Observe expiry" }));
    await expect(c.queryByText("DEMO-ABCDE", { exact: true })).not.toBeInTheDocument();
    await expect(c.getByText("Pairing code expired.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Observe access failure" }));
    await expect(c.queryByRole("button", { name: "Leave room" })).not.toBeInTheDocument();
    await expect(c.queryByRole("button", { name: "Pair device" })).not.toBeInTheDocument();
  },
};
export const IndependentPlayback: Story = {
  render: () => <Playback />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: /^Play$/ }));
    await expect(c.getByText("Accepted: play recording")).toBeVisible();
    await expect(c.getByText("Observed display: paused")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Observe playback" }));
    await expect(c.getByText("Observed display: playing")).toBeVisible();
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Approved recording" }), "embedded");
    await expect(c.getByRole("button", { name: "Seek" })).toBeDisabled();
    await userEvent.click(c.getByRole("button", { name: "Lose display access" }));
    await expect(c.getByRole("button", { name: "Load video" })).toBeDisabled();
  },
};
export const PresentationAccess: Story = {
  render: () => <Display />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await expect(c.queryByText("Public lesson prompt")).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Activate display" }));
    await expect(c.getByText("Public lesson prompt")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Observe permission loss" }));
    await expect(c.queryByText("Public lesson prompt")).not.toBeInTheDocument();
  },
};

export const PrivatePromptResponse: Story = {
  render: () => <Prompt />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await userEvent.type(c.getByRole("textbox", { name: "Activity title" }), "Check for understanding");
    await userEvent.type(c.getByRole("textbox", { name: "Question" }), "Is the instruction clear?");
    await userEvent.click(c.getByRole("button", { name: "Release question" }));
    await expect(c.getByText("Prompt release accepted.")).toBeVisible();
    await expect(c.getByText("Waiting for the facilitator.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Observe released prompt" }));
    await userEvent.click(c.getByRole("radio", { name: "Yes" }));
    await userEvent.click(c.getByRole("button", { name: "Submit response" }));
    await expect(c.getByText("Response accepted.")).toBeVisible();
    await expect(c.getByRole("button", { name: "Submit response" })).toBeDisabled();
    await userEvent.click(c.getByRole("button", { name: "Observe closed prompt" }));
    await expect(c.queryByRole("radio", { name: "Yes" })).not.toBeInTheDocument();
  },
};
