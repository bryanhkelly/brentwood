import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Supervision, Handoff, Takeover, Devices, Countdown } from "../../reference/fixtures/room-supervision-example";
import { deferredContentLoaded } from "../../testing/deferred-content";
const meta = { title: "03 Components/Room supervision", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const VisualReview: Story = { render: () => <Supervision /> };
export const AdultCheckoutAndVerifiedRelease: Story = {
  render: () => <Supervision />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await expect(c.queryByRole("button", { name: /Check out.*Maya/ })).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: /Check out.*Jordan/ }));
    await expect(c.getByText("Jordan Sample checked out.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: /Release to adult.*Maya/ }));
    const confirm = await c.findByRole("button", { name: "Confirm release" });
    await expect(confirm).toBeDisabled();
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Approved adult" }), "parent");
    await userEvent.click(c.getByRole("checkbox", { name: /I checked this adult's ID and approval/ }));
    await userEvent.click(confirm);
    await expect(c.getByText("Maya Example released to an approved adult.")).toBeVisible();
  },
};
export const HandoffRequestAndAccept: Story = {
  render: () => <Handoff canAccept />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Incoming adult" }), "casey");
    await userEvent.click(c.getByRole("button", { name: "Request handoff" }));
    await expect(c.getByText("Pending handoff: Alex Facilitator to Casey Supervisor")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Accept responsibility" }));
    await expect(c.getByText("Responsible adult: Casey Supervisor")).toBeVisible();
  },
};
export const HandoffAwaitingRecipient: Story = {
  render: () => <Handoff />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Incoming adult" }), "casey");
    await userEvent.click(c.getByRole("button", { name: "Request handoff" }));
    await expect(c.queryByRole("button", { name: "Accept responsibility" })).not.toBeInTheDocument();
  },
};
export const DirectTakeover: Story = {
  render: () => <Takeover />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    const take = c.getByRole("button", { name: "Take over from Alex Facilitator" });
    await expect(take).toBeEnabled();
    await userEvent.click(take);
    await expect(await c.findByText("Reason for taking over (required)")).toBeVisible();
    await expect(c.getByRole("textbox", { name: /Reason for taking over/ })).toHaveFocus();
    await expect(c.queryByText("Responsible adult: Casey Supervisor")).not.toBeInTheDocument();
    await userEvent.type(c.getByRole("textbox", { name: /Reason for taking over/ }), "Primary called away");
    await userEvent.click(take);
    await expect(c.getByText("Responsible adult: Casey Supervisor")).toBeVisible();
  },
};
export const DeviceAdministration: Story = { render: () => <Devices /> };
export const ActivityTimer: Story = { render: () => <Countdown /> };
