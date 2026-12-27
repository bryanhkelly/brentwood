import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { LaunchApprovalPanel } from "../../index";
import { useLaunchApprovalPanelProps } from "../../reference/fixtures/launch-approval-example";

const meta = {
  title: "03 Components/Launch approval panel",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div style={{ maxWidth: "48rem" }}>{Story()}</div>],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example(props: Parameters<typeof useLaunchApprovalPanelProps>[0]) {
  return <LaunchApprovalPanel {...useLaunchApprovalPanelProps(props)} />;
}

/** Not requested yet; asking moves the approval to waiting for review. */
export const NotRequested: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Launch approval" })).toBeVisible();
    await expect(canvas.getByText("Not requested")).toBeVisible();
    await expect(canvas.getByText(/reviews your site before you can place Classes/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Ask for approval" }));
    await expect(canvas.getByText("Waiting for review")).toBeVisible();
    await expect(canvas.getByText(/Your request was sent/)).toBeVisible();
    await expect(canvas.getByText("Maya Okafor")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Ask for approval" })).toBeNull();
  },
};

export const Pending: Story = {
  render: () => <Example initial="pending" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Waiting for review")).toBeVisible();
    await expect(canvas.getByText("Requested on")).toBeVisible();
    await expect(canvas.getByText("Maya Okafor")).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};

export const Approved: Story = {
  render: () => <Example initial="approved" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Approved")).toBeVisible();
    await expect(canvas.getByText("Jordan Lee")).toBeVisible();
    await expect(canvas.getByText("Becomuna Platform")).toBeVisible();
    await expect(canvas.getByText("In force until")).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};

/** Not approved: the administrator's note and Ask again. */
export const Declined: Story = {
  render: () => <Example initial="declined" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Not approved")).toBeVisible();
    await expect(canvas.getByText(/Add the site's physical address/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Ask again" }));
    await expect(canvas.getByText("Waiting for review")).toBeVisible();
  },
};

export const Expired: Story = {
  render: () => <Example initial="expired" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Expired")).toBeVisible();
    await expect(canvas.getByText(/no longer in force/)).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Ask again" })).toBeVisible();
  },
};

/** Withdrawn by an administrator: the reason, what closed, and Ask again. */
export const Withdrawn: Story = {
  render: () => <Example initial="withdrawn" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Withdrawn")).toBeVisible();
    await expect(canvas.getByText(/fire inspection failed/)).toBeVisible();
    await expect(canvas.getByText(/web address is closed/)).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Ask again" })).toBeVisible();
  },
};

/** An approval about to end can be asked for again. */
export const EndsSoon: Story = {
  render: () => <Example initial="approved" endsSoon />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/the approval ends soon/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Ask again" }));
    await expect(canvas.getByText("Waiting for review")).toBeVisible();
  },
};

/** A person who may not ask sees the approval read only. */
export const ReadOnly: Story = {
  render: () => <Example initial="declined" canRequest={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Add the site's physical address/)).toBeVisible();
    await expect(canvas.getByText("An organization manager asks for approval.")).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};

export const RequestRefused: Story = {
  render: () => <Example refuse="Your request was not sent. Add the site's address first." />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Ask for approval" }));
    await expect(canvas.getByText("Your request was not sent. Add the site's address first.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Ask for approval" })).toBeEnabled();
  },
};

export const Loading: Story = {
  render: () => <Example state={{ kind: "loading", message: "Loading the launch approval." }} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Loading the launch approval.")).toBeVisible();
  },
};

export const LoadFailed: Story = {
  render: () => <Example state={{ kind: "error", message: "The launch approval could not be loaded." }} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("The launch approval could not be loaded.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Retry" })).toBeVisible();
  },
};
